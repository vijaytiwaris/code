/**
 * Contests Routes
 * 
 * API endpoints for contest management
 */

import { Router } from 'express';
import { contestController } from '@/controllers/contestController';
import { authenticate } from '@/middleware/auth';
import { authorize } from '@/middleware/auth';
import { hiringRepository } from '@/repositories/hiringRepository';

const router = Router();

// Company exams are private (problems, participants and leaderboard would leak to anyone):
// they are served only through /api/hiring, so the public contest API answers 404 for them.
router.param('id', async (_req, res, next, id) => {
  try {
    if (await hiringRepository.getExam(id)) {
      res.status(404).json({ success: false, message: 'Contest not found' });
      return;
    }
  } catch {
    // not a valid id etc.: let the normal handler produce its own error
  }
  next();
});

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



