/**
 * AI Code Review Routes
 * 
 * API routes for AI code review features
 */

import { Router } from 'express';
import { aiCodeReviewController } from '@/controllers/aiCodeReviewController';
import { authenticate, optionalAuth } from '@/middleware/auth';
import { aiLimiter } from '@/middleware/rateLimiter';

const router = Router();
router.use(aiLimiter);

// POST /api/ai/ask-mentor - Socratic AI Mentor & Code Tutor (public/optional auth)
router.post('/ask-mentor', optionalAuth, aiCodeReviewController.askMentor);

// POST /api/ai/explain-approach - F2 Explain Mode (evaluate approach before coding)
router.post('/explain-approach', optionalAuth, aiCodeReviewController.explainApproach);

// POST /api/ai/measure-complexity - F6 Empirical Complexity Measurement
router.post('/measure-complexity', optionalAuth, aiCodeReviewController.measureComplexity);

// POST /api/ai/review-code - Review submitted code (protected)
router.post('/review-code', authenticate, aiCodeReviewController.reviewCode);

// POST /api/ai/generate-hints - Generate hints for problem (protected)
router.post('/generate-hints', authenticate, aiCodeReviewController.generateHints);

// POST /api/ai/explain-code - Explain code (public)
router.post('/explain-code', aiCodeReviewController.explainCode);

// POST /api/ai/analyze-complexity - Analyze time/space complexity (public)
router.post('/analyze-complexity', aiCodeReviewController.analyzeComplexity);

export default router;



