import { Router } from 'express';
import { authController } from './auth.controller';
import { authenticate } from '../../middleware/authenticate';
import { validate } from '../../middleware/validate';
import { registerSchema, loginSchema, updateProfileSchema, changePasswordSchema } from './auth.schema';

const router = Router();

router.post('/register', validate(registerSchema), authController.register);
router.post('/login', validate(loginSchema), authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authenticate, authController.logout);
router.get('/me', authenticate, authController.getMe);
router.patch('/me/profile', authenticate, validate(updateProfileSchema), authController.updateProfile);
router.post('/me/change-password', authenticate, validate(changePasswordSchema), authController.changePassword);

export default router;
