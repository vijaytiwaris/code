/**
 * AI Code Review Routes
 * 
 * API routes for AI code review features
 */

import { Router } from 'express';
import { aiCodeReviewController } from '@/controllers/aiCodeReviewController';
import { authenticate } from '@/middleware/auth';

const router = Router();

// POST /api/ai/review-code - Review submitted code (protected)
router.post('/review-code', authenticate, aiCodeReviewController.reviewCode);

// POST /api/ai/generate-hints - Generate hints for problem (protected)
router.post('/generate-hints', authenticate, aiCodeReviewController.generateHints);

// POST /api/ai/explain-code - Explain code (public)
router.post('/explain-code', aiCodeReviewController.explainCode);

// POST /api/ai/analyze-complexity - Analyze time/space complexity (public)
router.post('/analyze-complexity', aiCodeReviewController.analyzeComplexity);

export default router;



