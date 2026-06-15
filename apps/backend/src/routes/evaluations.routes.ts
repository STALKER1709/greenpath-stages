import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();
const prisma = new PrismaClient();

router.get('/', authenticate, async (_req, res) => {
  const evaluations = await prisma.evaluation.findMany({ include: { resultats: true } });
  return res.json(evaluations);
});

router.post('/', authenticate, authorize('ENCADREUR', 'COORDINATEUR', 'SUPER_ADMIN'), async (req, res) => {
  const eval_ = await prisma.evaluation.create({ data: req.body });
  return res.status(201).json(eval_);
});

router.put('/:evaluationId/noter/:stagiaireId', authenticate, authorize('ENCADREUR', 'COORDINATEUR', 'SUPER_ADMIN'), async (req, res) => {
  const { note, commentaire } = req.body;
  const result = await prisma.evaluationStagiaire.upsert({
    where: { evaluationId_stagiaireId: { evaluationId: req.params.evaluationId, stagiaireId: req.params.stagiaireId } },
    update: { note, commentaire, corrige: true, dateCorrige: new Date() },
    create: { evaluationId: req.params.evaluationId, stagiaireId: req.params.stagiaireId, note, commentaire, corrige: true, dateCorrige: new Date() },
  });
  return res.json(result);
});

export default router;
