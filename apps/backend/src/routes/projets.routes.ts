import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();
const prisma = new PrismaClient();

router.get('/', authenticate, async (_req, res) => {
  const projets = await prisma.projet.findMany({ include: { equipe: { include: { membres: true } }, livrables: true } });
  return res.json(projets);
});

router.post('/', authenticate, authorize('ENCADREUR', 'COORDINATEUR', 'SUPER_ADMIN'), async (req, res) => {
  const projet = await prisma.projet.create({ data: req.body });
  return res.status(201).json(projet);
});

router.post('/:id/livrables', authenticate, async (req, res) => {
  const livrable = await prisma.livrable.create({ data: { projetId: req.params.id, ...req.body } });
  return res.status(201).json(livrable);
});

export default router;
