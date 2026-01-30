/**
 * Ratings Routes
 * 
 * API endpoints for ratings and leaderboards
 */

import { Router } from 'express';
import { ratingController } from '@/controllers/ratingController';

const router = Router();

// Rating routes - /api/ratings
router.get('/user/:userId', ratingController.getUserRating);
router.get('/user/:userId/history', ratingController.getRatingHistory);

export { router as ratingRoutes };

