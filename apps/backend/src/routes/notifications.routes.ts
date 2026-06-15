import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../middleware/auth.middleware';
import { AuthRequest } from '../middleware/auth.middleware';

const router = Router();
const prisma = new PrismaClient();

router.get('/', authenticate, async (req: AuthRequest, res) => {
  const notifs = await prisma.notification.findMany({
    where: { userId: req.user!.id },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  return res.json(notifs);
});

router.put('/:id/lire', authenticate, async (req, res) => {
  const notif = await prisma.notification.update({ where: { id: req.params.id }, data: { lu: true } });
  return res.json(notif);
});

router.put('/lire-tout', authenticate, async (req: AuthRequest, res) => {
  await prisma.notification.updateMany({ where: { userId: req.user!.id }, data: { lu: true } });
  return res.json({ message: 'Toutes les notifications marquées comme lues' });
});

export default router;
