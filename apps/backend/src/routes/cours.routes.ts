import { Router } from 'express';
import * as controller from '../controllers/cours.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.get('/', authenticate, controller.getCours);
router.get('/:id', authenticate, controller.getCoursById);
router.post('/', authenticate, authorize('ENCADREUR', 'COORDINATEUR', 'SUPER_ADMIN'), controller.createCours);
router.put('/:id', authenticate, authorize('ENCADREUR', 'COORDINATEUR', 'SUPER_ADMIN'), controller.updateCours);
router.delete('/:id', authenticate, authorize('COORDINATEUR', 'SUPER_ADMIN'), controller.deleteCours);
router.post('/:id/ressources', authenticate, authorize('ENCADREUR', 'COORDINATEUR', 'SUPER_ADMIN'), controller.addRessource);

export default router;
