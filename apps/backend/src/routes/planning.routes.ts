import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();
const prisma = new PrismaClient();

router.get('/', authenticate, async (_req, res) => {
  const planning = await prisma.planning.findMany({ orderBy: { semaine: 'asc' } });
  return res.json(planning);
});

router.post('/', authenticate, authorize('COORDINATEUR', 'SUPER_ADMIN'), async (req, res) => {
  const plan = await prisma.planning.create({ data: req.body });
  return res.status(201).json(plan);
});

export default router;
