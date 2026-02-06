import { Router } from 'express';
import * as authController from '../controllers/auth.controller';
import { authenticate } from '../middlewares/auth.middleware';
import {validate} from '../validators/auth.validatior';
import { registerSchema, loginSchema } from '../validators/auth.validatior';

const router = Router();

router.post(
    '/register',
    validate(registerSchema),
    authController.register
);

router.post(
    '/login',
    validate(loginSchema),
    authController.login
);

router.get('/me', authenticate, authController.getMe);

router.post('/logout', authenticate, authController.logout);

export default router;