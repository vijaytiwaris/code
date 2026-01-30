/**
 * Users Schema Routes
 * 
 * POST   /api/users/create-account - Create new account
 * POST   /api/users/login - User login
 * GET    /api/users/profile - Get user profile (protected)
 * PUT    /api/users/profile - Update profile (protected)
 * PUT    /api/users/profile/image - Update profile image (protected)
 */

import { Router } from 'express';
import { usersSchemaController } from '@/controllers/usersSchemaController';
import { validateBody } from '@/middleware/validation';
import { authLimiter, apiLimiter } from '@/middleware/rateLimiter';
import {
  createAccountSchema,
  loginSchema,
  updateProfileSchema,
  updateProfileImageSchema,
} from '@/validators/usersSchemaValidators';
import { authenticate } from '@/middleware/auth';
import { uploadSingleProfileImage } from '@/middleware/upload';

const router = Router();

// Public routes
router.post(
  '/create-account',
  apiLimiter,
  validateBody(createAccountSchema),
  usersSchemaController.createAccount
);

router.post(
  '/login',
  authLimiter, // Stricter rate limit for login
  validateBody(loginSchema),
  usersSchemaController.login
);

// Protected routes (require authentication)
router.get(
  '/profile',
  authenticate,
  usersSchemaController.getProfile
);

router.put(
  '/profile',
  authenticate,
  validateBody(updateProfileSchema),
  usersSchemaController.updateProfile
);

router.put(
  '/profile/image',
  authenticate,
  uploadSingleProfileImage, // Multer middleware for file upload
  usersSchemaController.updateProfileImage
);

export default router;

