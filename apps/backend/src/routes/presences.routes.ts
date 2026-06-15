import { Router } from 'express';
import * as controller from '../controllers/presences.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.post('/marquer', authenticate, authorize('ENCADREUR', 'COORDINATEUR', 'SUPER_ADMIN'), controller.marquerPresence);
router.post('/batch', authenticate, authorize('ENCADREUR', 'COORDINATEUR', 'SUPER_ADMIN'), controller.marquerBatch);
router.get('/stagiaire/:stagiaireId', authenticate, controller.getPresencesStagiaire);
router.get('/date/:date', authenticate, authorize('ENCADREUR', 'COORDINATEUR', 'SUPER_ADMIN'), controller.getPresencesJour);
router.get('/stats/:stagiaireId', authenticate, controller.getStatsStagiaire);

export default router;
