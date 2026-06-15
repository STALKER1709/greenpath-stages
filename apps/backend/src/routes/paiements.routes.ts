import { Router } from 'express';
import * as paiementsController from '../controllers/paiements.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.post('/initier', authenticate, paiementsController.initierPaiement);
router.post('/notify', paiementsController.notifyCinetPay);
router.get('/historique', authenticate, paiementsController.getHistorique);
router.get('/stagiaire/:stagiaireId', authenticate, paiementsController.getPaiementsStagiaire);
router.put('/:id/valider', authenticate, authorize('ASSISTANT_ADMIN', 'COORDINATEUR', 'SUPER_ADMIN'), paiementsController.validerPaiement);
router.get('/:id/recu', authenticate, paiementsController.genererRecu);
router.get('/stats', authenticate, authorize('ASSISTANT_ADMIN', 'COORDINATEUR', 'SUPER_ADMIN'), paiementsController.getStats);

export default router;
