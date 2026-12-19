/**
 * Dashboard Routes
 * 
 * API endpoints for dashboard
 */

import { Router } from 'express';
import { dashboardController } from '@/controllers/dashboardController';
import { authenticate } from '@/middleware/auth';

const router = Router();

// All dashboard routes require authentication
router.use(authenticate);

router.get('/stats', dashboardController.getStats);
router.get('/activity', dashboardController.getActivity);
router.get('/daily-progress', dashboardController.getDailyProgress);
router.get('/user-stats', dashboardController.getUserStats);

export { router as dashboardRoutes };



