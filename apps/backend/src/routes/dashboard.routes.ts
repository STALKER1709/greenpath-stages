import { Router } from 'express';
import * as controller from '../controllers/dashboard.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.get('/coordinateur', authenticate, authorize('COORDINATEUR', 'SUPER_ADMIN'), controller.getDashboardCoordinateur);
router.get('/admin', authenticate, authorize('ASSISTANT_ADMIN', 'COORDINATEUR', 'SUPER_ADMIN'), controller.getDashboardAdmin);
router.get('/encadreur', authenticate, authorize('ENCADREUR', 'COORDINATEUR', 'SUPER_ADMIN'), controller.getDashboardEncadreur);
router.get('/stagiaire', authenticate, authorize('STAGIAIRE'), controller.getDashboardStagiaire);

export default router;
