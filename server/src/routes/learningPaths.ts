/**
 * Learning Paths Routes
 * 
 * API endpoints for learning path management
 */

import { Router } from 'express';
import { learningPathController } from '@/controllers/learningPathController';
import { authenticate } from '@/middleware/auth';

const router = Router();

// Public routes
router.get('/', learningPathController.getAll);
router.get('/:id', learningPathController.getById);
router.get('/:id/problems', learningPathController.getProblems);

// Protected routes
router.post('/:id/enroll', authenticate, learningPathController.enroll);
router.get('/:id/progress', authenticate, learningPathController.getProgress);
router.get('/:id/next-problem', authenticate, learningPathController.getNextProblem);

// Admin routes (protected)
router.post('/', authenticate, learningPathController.create);
router.put('/:id', authenticate, learningPathController.update);
router.delete('/:id', authenticate, learningPathController.delete);

export { router as learningPathRoutes };



