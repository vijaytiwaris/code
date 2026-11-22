/**
 * Mock Interview Routes
 * 
 * API endpoints for mock interviews
 */

import { Router } from 'express';
import { mockInterviewController } from '@/controllers/mockInterviewController';
import { aiCodeReviewController } from '@/controllers/aiCodeReviewController';
import { authenticate } from '@/middleware/auth';

const router = Router();

// Public routes
router.get('/', mockInterviewController.getAll);
router.get('/:id', mockInterviewController.getById);

// Protected routes
router.use(authenticate);
router.post('/simulate/:problemId', aiCodeReviewController.simulateInterview);
router.get('/session/:id', mockInterviewController.getSession);
router.post('/:id/start', mockInterviewController.startInterview);
router.post('/:id/submit', mockInterviewController.submitSolution);
router.post('/:id/complete', mockInterviewController.completeInterview);
router.get('/:id/feedback', mockInterviewController.getFeedback);

export { router as interviewRoutes };

