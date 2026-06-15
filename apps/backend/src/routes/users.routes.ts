import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { AuthRequest } from '../middleware/auth.middleware';

const router = Router();
const prisma = new PrismaClient();

router.get('/', authenticate, authorize('COORDINATEUR', 'SUPER_ADMIN'), async (_req, res) => {
  const users = await prisma.user.findMany({ omit: { password: true } });
  return res.json(users);
});

router.put('/:id', authenticate, async (req: AuthRequest, res) => {
  const { nom, prenom, telephone, avatar, langue } = req.body;
  const user = await prisma.user.update({
    where: { id: req.params.id },
    data: { nom, prenom, telephone, avatar, langue },
    omit: { password: true }
  });
  return res.json(user);
});

export default router;
