import { Router } from 'express';
import * as controller from '../controllers/stagiaires.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.get('/', authenticate, authorize('COORDINATEUR', 'ENCADREUR', 'ASSISTANT_ADMIN', 'SUPER_ADMIN'), controller.getAll);
router.get('/stats', authenticate, authorize('COORDINATEUR', 'ASSISTANT_ADMIN', 'SUPER_ADMIN'), controller.getStats);
router.get('/:id', authenticate, controller.getById);
router.put('/:id/statut', authenticate, authorize('COORDINATEUR', 'ASSISTANT_ADMIN', 'SUPER_ADMIN'), controller.updateStatut);
router.put('/:id/encadreur', authenticate, authorize('COORDINATEUR', 'SUPER_ADMIN'), controller.assignEncadreur);
router.delete('/:id', authenticate, authorize('SUPER_ADMIN'), controller.deleteStagiaire);

export default router;
