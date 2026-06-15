import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.middleware';

const prisma = new PrismaClient();

export const getCours = async (req: AuthRequest, res: Response) => {
  try {
    const { pole, semaine } = req.query;
    let userPole: string | undefined;

    if (req.user?.role === 'STAGIAIRE') {
      const user = await prisma.user.findUnique({ where: { id: req.user.id }, include: { stagiaire: true } });
      userPole = user?.stagiaire?.pole;
    }

    const where: any = { actif: true };
    if (pole || userPole) where.pole = pole || userPole;
    if (semaine) where.semaine = parseInt(semaine as string);

    const cours = await prisma.cours.findMany({
      where,
      include: { ressources: { orderBy: { ordre: 'asc' } }, encadreur: { include: { user: { omit: { password: true } } } } },
      orderBy: [{ semaine: 'asc' }, { ordre: 'asc' }]
    });
    return res.json(cours);
  } catch {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const getCoursById = async (req: Request, res: Response) => {
  try {
    const cours = await prisma.cours.findUnique({
      where: { id: req.params.id },
      include: { ressources: { orderBy: { ordre: 'asc' } }, encadreur: { include: { user: true } } }
    });
    if (!cours) return res.status(404).json({ error: 'Cours non trouvé' });
    return res.json(cours);
  } catch {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const createCours = async (req: AuthRequest, res: Response) => {
  try {
    const { titre, description, pole, semaine, ordre } = req.body;
    const encadreur = await prisma.encadreur.findUnique({ where: { userId: req.user!.id } });

    const cours = await prisma.cours.create({
      data: { titre, description, pole, semaine, ordre: ordre || 0, encadreurId: encadreur?.id }
    });
    return res.status(201).json(cours);
  } catch {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const updateCours = async (req: Request, res: Response) => {
  try {
    const cours = await prisma.cours.update({
      where: { id: req.params.id },
      data: req.body
    });
    return res.json(cours);
  } catch {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const deleteCours = async (req: Request, res: Response) => {
  try {
    await prisma.cours.delete({ where: { id: req.params.id } });
    return res.json({ message: 'Cours supprimé' });
  } catch {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const addRessource = async (req: Request, res: Response) => {
  try {
    const { titre, type, url, taille, ordre } = req.body;
    const ressource = await prisma.ressource.create({
      data: { coursId: req.params.id, titre, type, url, taille, ordre: ordre || 0 }
    });
    return res.status(201).json(ressource);
  } catch {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};
