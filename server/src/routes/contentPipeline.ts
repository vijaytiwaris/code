/**
 * Content Pipeline Routes
 * Endpoints for Planner, Generator, Validator, Quality Checks, and Review Queue
 * docs/ai-content-pipeline.md
 */

import { Router } from 'express';
import { contentPipelineController } from '@/controllers/contentPipelineController';
import { optionalAuth, authenticate } from '@/middleware/auth';

const router = Router();

// GET /api/content-pipeline/health - Content inventory health & budget alerts
router.get('/health', contentPipelineController.getHealth);

// GET /api/content-pipeline/inventory - Category inventory vs targets
router.get('/inventory', contentPipelineController.getInventory);

// GET /api/content-pipeline/runs - List recent generation runs
router.get('/runs', contentPipelineController.getRuns);

// GET /api/content-pipeline/runs/:id - Get single generation run
router.get('/runs/:id', contentPipelineController.getRunById);

// GET /api/content-pipeline/review-queue - Problems needing review with validation reports
router.get('/review-queue', optionalAuth, contentPipelineController.getReviewQueue);

// POST /api/content-pipeline/generate - Trigger manual problem generation & validation
router.post('/generate', optionalAuth, contentPipelineController.triggerGeneration);

// POST /api/content-pipeline/plan - Run planner to identify inventory gaps & generate jobs
router.post('/plan', optionalAuth, contentPipelineController.triggerPlanner);

// POST /api/content-pipeline/review/:problemId - Approve, Reject, Edit, or Regenerate
router.post('/review/:problemId', optionalAuth, contentPipelineController.submitReviewAction);

export default router;
