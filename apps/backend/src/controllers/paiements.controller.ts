import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import axios from 'axios';
import { AuthRequest } from '../middleware/auth.middleware';
import { v4 as uuidv4 } from 'uuid';

const prisma = new PrismaClient();

export const initierPaiement = async (req: AuthRequest, res: Response) => {
  try {
    const { montant, methode, tranche, phoneNumber } = req.body;
    const userId = req.user!.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { stagiaire: true }
    });
    if (!user?.stagiaire) return res.status(404).json({ error: 'Stagiaire non trouvé' });

    const transactionId = `GP-${uuidv4().substring(0, 8).toUpperCase()}`;

    if (methode === 'MTN_MOBILE_MONEY' || methode === 'ORANGE_MONEY') {
      const cinetpayPayload = {
        apikey: process.env.CINETPAY_API_KEY,
        site_id: process.env.CINETPAY_SITE_ID,
        transaction_id: transactionId,
        amount: montant,
        currency: 'XAF',
        description: `Frais de stage GreenPath - Tranche ${tranche}`,
        notify_url: process.env.CINETPAY_NOTIFY_URL,
        return_url: process.env.CINETPAY_RETURN_URL,
        customer_name: user.nom,
        customer_surname: user.prenom,
        customer_email: user.email,
        customer_phone_number: phoneNumber || user.telephone,
        customer_address: 'Cameroun',
        customer_city: 'Yaoundé',
        customer_country: 'CM',
        customer_state: 'CM',
        customer_zip_code: '237',
        channels: methode === 'MTN_MOBILE_MONEY' ? 'MOBILE_MONEY' : 'ORANGE_MONEY',
      };

      const cinetpayRes = await axios.post('https://api-checkout.cinetpay.com/v2/payment', cinetpayPayload);

      const paiement = await prisma.paiement.create({
        data: {
          stagiaireId: user.stagiaire.id,
          montant,
          methode,
          statut: 'EN_ATTENTE',
          transactionId,
          phoneNumber: phoneNumber || user.telephone,
          tranche,
        }
      });

      return res.json({
        paiementId: paiement.id,
        transactionId,
        paymentUrl: cinetpayRes.data.data?.payment_url,
        message: 'Paiement initié avec succès',
      });
    }

    const paiement = await prisma.paiement.create({
      data: {
        stagiaireId: user.stagiaire.id,
        montant,
        methode,
        statut: 'EN_ATTENTE',
        transactionId,
        tranche,
        notes: 'En attente de validation manuelle',
      }
    });

    return res.json({ paiementId: paiement.id, transactionId, message: 'Paiement enregistré, en attente de validation' });
  } catch (error) {
    console.error('Paiement error:', error);
    return res.status(500).json({ error: 'Erreur lors de l\'initiation du paiement' });
  }
};

export const notifyCinetPay = async (req: Request, res: Response) => {
  try {
    const { cpm_trans_id, cpm_result, cpm_trans_status } = req.body;

    const paiement = await prisma.paiement.findUnique({ where: { transactionId: cpm_trans_id } });
    if (!paiement) return res.status(404).json({ error: 'Transaction non trouvée' });

    if (cpm_result === '00' && cpm_trans_status === 'ACCEPTED') {
      await prisma.paiement.update({
        where: { id: paiement.id },
        data: { statut: 'VALIDE', validatedAt: new Date() }
      });

      const totalPaye = await prisma.paiement.aggregate({
        where: { stagiaireId: paiement.stagiaireId, statut: 'VALIDE' },
        _sum: { montant: true }
      });

      const montantPaye = totalPaye._sum.montant || 0;
      let statutPaiement: 'NON_PAYE' | 'PARTIELLEMENT_PAYE' | 'PAYE' = 'NON_PAYE';
      if (montantPaye >= 50000) statutPaiement = 'PAYE';
      else if (montantPaye > 0) statutPaiement = 'PARTIELLEMENT_PAYE';

      await prisma.stagiaire.update({
        where: { id: paiement.stagiaireId },
        data: { montantPaye, statutPaiement }
      });
    } else {
      await prisma.paiement.update({
        where: { id: paiement.id },
        data: { statut: 'ECHEC' }
      });
    }

    return res.json({ message: 'Notification traitée' });
  } catch (error) {
    console.error('CinetPay notify error:', error);
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const getHistorique = async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: { stagiaire: true }
    });

    const paiements = await prisma.paiement.findMany({
      where: { stagiaireId: user?.stagiaire?.id },
      orderBy: { createdAt: 'desc' }
    });

    return res.json(paiements);
  } catch {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const getPaiementsStagiaire = async (req: AuthRequest, res: Response) => {
  try {
    const paiements = await prisma.paiement.findMany({
      where: { stagiaireId: req.params.stagiaireId },
      orderBy: { createdAt: 'desc' }
    });
    return res.json(paiements);
  } catch {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const validerPaiement = async (req: AuthRequest, res: Response) => {
  try {
    const paiement = await prisma.paiement.update({
      where: { id: req.params.id },
      data: { statut: 'VALIDE', validatedAt: new Date() },
      include: { stagiaire: true }
    });

    const totalPaye = await prisma.paiement.aggregate({
      where: { stagiaireId: paiement.stagiaireId, statut: 'VALIDE' },
      _sum: { montant: true }
    });
    const montantPaye = totalPaye._sum.montant || 0;
    const statutPaiement = montantPaye >= 50000 ? 'PAYE' : 'PARTIELLEMENT_PAYE';

    await prisma.stagiaire.update({
      where: { id: paiement.stagiaireId },
      data: { montantPaye, statutPaiement }
    });

    return res.json({ message: 'Paiement validé', paiement });
  } catch {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const genererRecu = async (req: AuthRequest, res: Response) => {
  try {
    const paiement = await prisma.paiement.findUnique({
      where: { id: req.params.id },
      include: { stagiaire: { include: { user: true } } }
    });
    if (!paiement) return res.status(404).json({ error: 'Paiement non trouvé' });

    return res.json({
      recu: {
        numero: paiement.transactionId,
        date: paiement.createdAt,
        stagiaire: `${paiement.stagiaire.user.prenom} ${paiement.stagiaire.user.nom}`,
        montant: paiement.montant,
        methode: paiement.methode,
        statut: paiement.statut,
        tranche: paiement.tranche,
      }
    });
  } catch {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const getStats = async (_req: AuthRequest, res: Response) => {
  try {
    const totalPaiements = await prisma.paiement.aggregate({
      where: { statut: 'VALIDE' },
      _sum: { montant: true },
      _count: true
    });

    const parMethode = await prisma.paiement.groupBy({
      by: ['methode'],
      where: { statut: 'VALIDE' },
      _sum: { montant: true },
      _count: true,
    });

    const stagiairesPayes = await prisma.stagiaire.count({ where: { statutPaiement: 'PAYE' } });
    const stagiairesPartiels = await prisma.stagiaire.count({ where: { statutPaiement: 'PARTIELLEMENT_PAYE' } });
    const stagiairesNonPayes = await prisma.stagiaire.count({ where: { statutPaiement: 'NON_PAYE' } });

    return res.json({
      totalRecettes: totalPaiements._sum.montant || 0,
      totalTransactions: totalPaiements._count,
      parMethode,
      stagiairesPayes,
      stagiairesPartiels,
      stagiairesNonPayes,
    });
  } catch {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};
