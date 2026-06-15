import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.middleware';

const prisma = new PrismaClient();

export const getDashboardCoordinateur = async (_req: AuthRequest, res: Response) => {
  try {
    const [totalStagiaires, totalPaye, parPole, parStatut, parEtablissement] = await Promise.all([
      prisma.stagiaire.count(),
      prisma.paiement.aggregate({ where: { statut: 'VALIDE' }, _sum: { montant: true } }),
      prisma.stagiaire.groupBy({ by: ['pole'], _count: true }),
      prisma.stagiaire.groupBy({ by: ['statut'], _count: true }),
      prisma.stagiaire.groupBy({ by: ['etablissement'], _count: true }),
    ]);

    return res.json({
      totalStagiaires,
      totalRecettes: totalPaye._sum.montant || 0,
      objectifRecettes: 4000000,
      tauxRemplissage: Math.round((totalStagiaires / 80) * 100),
      parPole,
      parStatut,
      parEtablissement,
    });
  } catch {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const getDashboardAdmin = async (_req: AuthRequest, res: Response) => {
  try {
    const [totalStagiaires, payes, partiels, nonPayes, totalRecettes, recentPaiements] = await Promise.all([
      prisma.stagiaire.count(),
      prisma.stagiaire.count({ where: { statutPaiement: 'PAYE' } }),
      prisma.stagiaire.count({ where: { statutPaiement: 'PARTIELLEMENT_PAYE' } }),
      prisma.stagiaire.count({ where: { statutPaiement: 'NON_PAYE' } }),
      prisma.paiement.aggregate({ where: { statut: 'VALIDE' }, _sum: { montant: true } }),
      prisma.paiement.findMany({ take: 10, orderBy: { createdAt: 'desc' }, include: { stagiaire: { include: { user: true } } } }),
    ]);

    return res.json({
      totalStagiaires,
      paiements: { payes, partiels, nonPayes },
      totalRecettes: totalRecettes._sum.montant || 0,
      recentPaiements,
    });
  } catch {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const getDashboardEncadreur = async (req: AuthRequest, res: Response) => {
  try {
    const encadreur = await prisma.encadreur.findUnique({ where: { userId: req.user!.id } });
    if (!encadreur) return res.status(404).json({ error: 'Encadreur non trouvé' });

    const [stagiaires, coursCount, today] = await Promise.all([
      prisma.stagiaire.count({ where: { encadreurId: encadreur.id } }),
      prisma.cours.count({ where: { encadreurId: encadreur.id } }),
      prisma.presence.groupBy({
        by: ['statut'],
        where: { encadreurId: encadreur.id, date: { gte: new Date(new Date().setHours(0,0,0,0)) } },
        _count: true,
      }),
    ]);

    return res.json({ totalStagiaires: stagiaires, totalCours: coursCount, presencesAujourdhui: today });
  } catch {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const getDashboardStagiaire = async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: { stagiaire: { include: { evaluations: { include: { evaluation: true } }, paiements: true, presences: true } } }
    });
    if (!user?.stagiaire) return res.status(404).json({ error: 'Stagiaire non trouvé' });

    const { stagiaire } = user;
    const presentsCount = stagiaire.presences.filter(p => p.statut === 'PRESENT').length;
    const tauxPresence = stagiaire.presences.length > 0 ? Math.round((presentsCount / stagiaire.presences.length) * 100) : 0;
    const notes = stagiaire.evaluations.filter(e => e.note !== null).map(e => e.note!);
    const moyenneNotes = notes.length > 0 ? (notes.reduce((a, b) => a + b, 0) / notes.length).toFixed(1) : null;

    return res.json({
      stagiaire: { ...stagiaire, user: undefined },
      tauxPresence,
      moyenneNotes,
      montantRestant: stagiaire.montantDu - stagiaire.montantPaye,
      coursCount: await prisma.cours.count({ where: { pole: stagiaire.pole, actif: true } }),
    });
  } catch {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};
