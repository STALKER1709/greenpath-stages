import { Router } from 'express';
import * as controller from '../controllers/attestations.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.post('/generer/:stagiaireId', authenticate, authorize('COORDINATEUR', 'SUPER_ADMIN'), controller.genererAttestation);
router.get('/:id', authenticate, controller.getAttestation);
router.get('/:id/pdf', controller.downloadPDF);
router.get('/verifier/:numero', controller.verifierAttestation);

export default router;
