/**
 * Complete Auth Routes
 * 
 * POST   /api/auth/verify-email - Verify email
 * POST   /api/auth/resend-verification - Resend verification email
 * POST   /api/auth/forgot-password - Forgot password
 * POST   /api/auth/reset-password - Reset password
 * POST   /api/auth/change-password - Change password (protected)
 * POST   /api/auth/refresh-token - Refresh access token
 * POST   /api/auth/logout - Logout (protected)
 * GET    /api/auth/sessions - Get user sessions (protected)
 * DELETE /api/auth/sessions/:sessionId - Revoke session (protected)
 */

import { Router } from 'express';
import { completeAuthController } from '@/controllers/completeAuthController';
import { validateBody } from '@/middleware/validation';
import { apiLimiter } from '@/middleware/rateLimiter';
import {
  verifyEmailSchema,
  resendVerificationSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  refreshTokenSchema,
  logoutSchema,
} from '@/validators/authValidators';
import { authenticate } from '@/middleware/auth';

const router = Router();

// Apply rate limiting to all auth routes
router.use(apiLimiter);

// Public routes
router.post(
  '/verify-email',
  validateBody(verifyEmailSchema),
  completeAuthController.verifyEmail
);

router.post(
  '/resend-verification',
  validateBody(resendVerificationSchema),
  completeAuthController.resendVerification
);

router.post(
  '/forgot-password',
  validateBody(forgotPasswordSchema),
  completeAuthController.forgotPassword
);

router.post(
  '/reset-password',
  validateBody(resetPasswordSchema),
  completeAuthController.resetPassword
);

router.post(
  '/refresh-token',
  validateBody(refreshTokenSchema),
  completeAuthController.refreshToken
);

// Protected routes (require authentication)
router.post(
  '/change-password',
  authenticate,
  validateBody(changePasswordSchema),
  completeAuthController.changePassword
);

router.post(
  '/logout',
  authenticate,
  validateBody(logoutSchema),
  completeAuthController.logout
);

router.get(
  '/sessions',
  authenticate,
  completeAuthController.getSessions
);

router.delete(
  '/sessions/:sessionId',
  authenticate,
  completeAuthController.revokeSession
);

export default router;



