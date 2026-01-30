/**
 * Submissions Routes
 * 
 * API endpoints for code submissions
 */

import { Router } from 'express';
import { submissionController } from '@/controllers/submissionController';
import { authenticate } from '@/middleware/auth';

const router = Router();

// All submission routes require authentication
router.use(authenticate);

// Execute code with custom input
router.post('/execute', submissionController.executeCode);

// Submit solution
router.post('/', submissionController.submit);

// Get all submissions (with filters)
router.get('/', submissionController.getAll);

// Get submission by ID
router.get('/:id', submissionController.getById);

// Get test case results for a submission
router.get('/:id/test-results', submissionController.getTestResults);

// Get user submissions
router.get('/user/:userId', submissionController.getByUserId);

// Get problem submissions
router.get('/problem/:problemId', submissionController.getByProblemId);

export { router as submissionRoutes };



