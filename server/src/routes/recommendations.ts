/**
 * Recommendation Routes
 * 
 * API routes for recommendations and study plans
 */

import { Router } from 'express';
import { recommendationController } from '@/controllers/recommendationController';
import { authenticate } from '@/middleware/auth';

const router = Router();

// GET /api/recommendations/similar/:problemId - Get similar problems (public)
router.get('/similar/:problemId', recommendationController.getSimilarProblems);

// All other routes require authentication
router.use(authenticate);

// GET /api/recommendations/problems - Get recommended problems
router.get('/problems', recommendationController.getRecommendedProblems);

// GET /api/recommendations/next - Get next problem suggestion
router.get('/next', recommendationController.getNextProblem);

// GET /api/recommendations/study-plan - Generate study plan
router.get('/study-plan', recommendationController.generateStudyPlan);

// GET /api/recommendations/daily-plan - Get daily practice plan
router.get('/daily-plan', recommendationController.getDailyPlan);

export default router;

