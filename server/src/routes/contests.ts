/**
 * Contests Routes
 * 
 * API endpoints for contest management
 */

import { Router } from 'express';
import { contestController } from '@/controllers/contestController';
import { authenticate } from '@/middleware/auth';
import { authorize } from '@/middleware/auth';

const router = Router();

// Public routes
router.get('/', contestController.getAll);
router.get('/:id', contestController.getById);
router.get('/:id/problems', contestController.getProblems);
router.get('/:id/leaderboard', contestController.getLeaderboard);
router.get('/:id/participants', contestController.getParticipants);
router.get('/:id/announcements', contestController.getAnnouncements);

// Protected routes
router.post('/:id/register', authenticate, contestController.register);

// Admin only routes
router.post('/', authenticate, authorize('admin'), contestController.create);
router.put('/:id', authenticate, authorize('admin'), contestController.update);

export { router as contestRoutes };



