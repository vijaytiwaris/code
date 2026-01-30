// Authentication routes

import { Router } from 'express';
import { authController } from '@/controllers/authController';
import { authLimiter } from '@/middleware/rateLimiter';
import { validateBody } from '@/middleware/validation';
import { loginSchema, registerSchema } from '@/validators/authValidators';

const router = Router();

// Apply rate limiting to auth routes
router.use(authLimiter);

// POST /api/v1/auth/register
router.post('/register', validateBody(registerSchema), authController.register);

// POST /api/v1/auth/login
router.post('/login', validateBody(loginSchema), authController.login);

// POST /api/v1/auth/logout
router.post('/logout', authController.logout);

// POST /api/v1/auth/refresh
router.post('/refresh', authController.refreshToken);

// POST /api/v1/auth/forgot-password
router.post('/forgot-password', authController.forgotPassword);

// POST /api/v1/auth/reset-password
router.post('/reset-password', authController.resetPassword);

// POST /api/v1/auth/verify-email
router.post('/verify-email', authController.verifyEmail);

export { router as authRoutes };

