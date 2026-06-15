import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.middleware';

const prisma = new PrismaClient();

export const marquerPresence = async (req: AuthRequest, res: Response) => {
  try {
    const { stagiaireId, date, statut, heure, motif } = req.body;
    const encadreur = await prisma.encadreur.findUnique({ where: { userId: req.user!.id } });

    const presence = await prisma.presence.upsert({
      where: { stagiaireId_date: { stagiaireId, date: new Date(date) } },
      update: { statut, heure, motif, encadreurId: encadreur?.id },
      create: { stagiaireId, date: new Date(date), statut, heure, motif, encadreurId: encadreur?.id },
    });
    return res.json(presence);
  } catch {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const marquerBatch = async (req: AuthRequest, res: Response) => {
  try {
    const { presences, date } = req.body;
    const encadreur = await prisma.encadreur.findUnique({ where: { userId: req.user!.id } });

    const results = await Promise.all(
      presences.map((p: { stagiaireId: string; statut: string }) =>
        prisma.presence.upsert({
          where: { stagiaireId_date: { stagiaireId: p.stagiaireId, date: new Date(date) } },
          update: { statut: p.statut as any, encadreurId: encadreur?.id },
          create: { stagiaireId: p.stagiaireId, date: new Date(date), statut: p.statut as any, encadreurId: encadreur?.id },
        })
      )
    );
    return res.json({ message: 'Présences enregistrées', count: results.length });
  } catch {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const getPresencesStagiaire = async (req: Request, res: Response) => {
  try {
    const presences = await prisma.presence.findMany({
      where: { stagiaireId: req.params.stagiaireId },
      orderBy: { date: 'desc' }
    });
    return res.json(presences);
  } catch {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const getPresencesJour = async (req: Request, res: Response) => {
  try {
    const date = new Date(req.params.date);
    const presences = await prisma.presence.findMany({
      where: { date },
      include: { stagiaire: { include: { user: { omit: { password: true } } } } },
    });
    return res.json(presences);
  } catch {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const getStatsStagiaire = async (req: Request, res: Response) => {
  try {
    const stats = await prisma.presence.groupBy({
      by: ['statut'],
      where: { stagiaireId: req.params.stagiaireId },
      _count: true,
    });
    const total = await prisma.presence.count({ where: { stagiaireId: req.params.stagiaireId } });
    const presents = stats.find(s => s.statut === 'PRESENT')?._count || 0;
    const tauxPresence = total > 0 ? Math.round((presents / total) * 100) : 0;
    return res.json({ stats, total, presents, tauxPresence });
  } catch {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};
