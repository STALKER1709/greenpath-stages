import { Router } from 'express';
import { body } from 'express-validator';
import * as authController from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.post('/register',
  [
    body('nom').notEmpty().trim(),
    body('prenom').notEmpty().trim(),
    body('email').isEmail().normalizeEmail(),
    body('telephone').notEmpty(),
    body('password').isLength({ min: 8 }),
    body('pole').notEmpty(),
    body('etablissement').notEmpty(),
    body('niveau').notEmpty(),
  ],
  authController.register
);

router.post('/login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty(),
  ],
  authController.login
);

router.post('/refresh', authController.refreshToken);
router.post('/logout', authenticate, authController.logout);
router.get('/me', authenticate, authController.getMe);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);

export default router;
