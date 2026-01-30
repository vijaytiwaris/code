/**
 * Topic Practice Routes
 * 
 * API routes for topic-wise practice
 */

import { Router } from 'express';
import { topicPracticeController } from '@/controllers/topicPracticeController';
import { authenticate } from '@/middleware/auth';

const router = Router();

// GET /api/topics - Get all topics (public)
router.get('/', topicPracticeController.getTopics);

// GET /api/topics/:categoryId/problems - Get topic problems (public)
router.get('/:categoryId/problems', topicPracticeController.getTopicProblems);

// GET /api/topics/:categoryId/stats - Get user topic stats (protected)
router.get('/:categoryId/stats', authenticate, topicPracticeController.getTopicStats);

// GET /api/topics/:categoryId/progress - Get topic progress (protected)
router.get('/:categoryId/progress', authenticate, topicPracticeController.getTopicProgress);

export default router;



