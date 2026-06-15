import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.middleware';

const prisma = new PrismaClient();

export const getAll = async (req: AuthRequest, res: Response) => {
  try {
    const { pole, statut, etablissement, search, page = '1', limit = '20' } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const where: any = {};
    if (pole) where.pole = pole;
    if (statut) where.statut = statut;
    if (etablissement) where.etablissement = etablissement;
    if (search) {
      where.user = {
        OR: [
          { nom: { contains: search as string, mode: 'insensitive' } },
          { prenom: { contains: search as string, mode: 'insensitive' } },
          { email: { contains: search as string, mode: 'insensitive' } },
        ]
      };
    }

    const [stagiaires, total] = await Promise.all([
      prisma.stagiaire.findMany({
        where,
        include: { user: { omit: { password: true } }, encadreur: { include: { user: true } } },
        skip,
        take: parseInt(limit as string),
        orderBy: { createdAt: 'desc' }
      }),
      prisma.stagiaire.count({ where })
    ]);

    return res.json({ stagiaires, total, page: parseInt(page as string), pages: Math.ceil(total / parseInt(limit as string)) });
  } catch {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const getById = async (req: Request, res: Response) => {
  try {
    const stagiaire = await prisma.stagiaire.findUnique({
      where: { id: req.params.id },
      include: {
        user: { omit: { password: true } },
        encadreur: { include: { user: true } },
        paiements: { orderBy: { createdAt: 'desc' } },
        presences: { orderBy: { date: 'desc' }, take: 30 },
        evaluations: { include: { evaluation: true } },
        equipes: { include: { equipe: true } },
        attestation: true,
      }
    });
    if (!stagiaire) return res.status(404).json({ error: 'Stagiaire non trouvé' });
    return res.json(stagiaire);
  } catch {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const updateStatut = async (req: Request, res: Response) => {
  try {
    const { statut } = req.body;
    const stagiaire = await prisma.stagiaire.update({
      where: { id: req.params.id },
      data: { statut },
      include: { user: { omit: { password: true } } }
    });
    return res.json({ message: 'Statut mis à jour', stagiaire });
  } catch {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const assignEncadreur = async (req: Request, res: Response) => {
  try {
    const { encadreurId } = req.body;
    const stagiaire = await prisma.stagiaire.update({
      where: { id: req.params.id },
      data: { encadreurId },
      include: { user: true, encadreur: { include: { user: true } } }
    });
    return res.json({ message: 'Encadreur assigné', stagiaire });
  } catch {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const getStats = async (_req: Request, res: Response) => {
  try {
    const [total, parPole, parEtablissement, parStatut] = await Promise.all([
      prisma.stagiaire.count(),
      prisma.stagiaire.groupBy({ by: ['pole'], _count: true }),
      prisma.stagiaire.groupBy({ by: ['etablissement'], _count: true }),
      prisma.stagiaire.groupBy({ by: ['statut'], _count: true }),
    ]);
    return res.json({ total, parPole, parEtablissement, parStatut });
  } catch {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const deleteStagiaire = async (req: Request, res: Response) => {
  try {
    const stagiaire = await prisma.stagiaire.findUnique({ where: { id: req.params.id } });
    if (!stagiaire) return res.status(404).json({ error: 'Stagiaire non trouvé' });
    await prisma.user.delete({ where: { id: stagiaire.userId } });
    return res.json({ message: 'Stagiaire supprimé' });
  } catch {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};
