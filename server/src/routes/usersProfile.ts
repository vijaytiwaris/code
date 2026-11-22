// Users routes

import { Router } from 'express';
import { userProfileController } from '@/controllers/userProfileController';
import { aiCodeReviewController } from '@/controllers/aiCodeReviewController';
import { authenticate } from '@/middleware/auth';

const router = Router();

// Apply authentication to all users routes
router.use(authenticate);

// GET /api/users/me/practice-analytics - F9 Process Analytics
router.get('/me/practice-analytics', aiCodeReviewController.getPracticeAnalytics);

// GET /api/users/profile - Get current user's profile
router.get('/profile', userProfileController.getProfile);

// POST /api/users/profile - Create user profile
router.post('/profile', userProfileController.createProfile);

// PUT /api/users/profile - Update user profile
router.put('/profile', userProfileController.updateProfile);

export default router;




