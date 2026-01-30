/**
 * Profile Routes
 * 
 * API endpoints for profile, preferences, and subscription
 */

import { Router } from 'express';
import { profileController } from '@/controllers/profileController';
import { authenticate } from '@/middleware/auth';

const router = Router();

// All profile routes require authentication
router.use(authenticate);

router.get('/', profileController.getProfile);
router.put('/', profileController.updateProfile);
router.get('/preferences', profileController.getPreferences);
router.put('/preferences', profileController.updatePreferences);
router.get('/subscription', profileController.getSubscription);
router.post('/avatar', profileController.uploadMiddleware, profileController.uploadAvatar);

export { router as profileRoutes };



