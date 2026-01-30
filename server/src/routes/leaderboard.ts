/**
 * Leaderboard Routes
 * 
 * API endpoints for leaderboards
 */

import { Router } from 'express';
import { ratingController } from '@/controllers/ratingController';

const router = Router();

// Leaderboard routes - /api/leaderboard
router.get('/global', ratingController.getGlobalLeaderboard);
router.get('/weekly', ratingController.getWeeklyLeaderboard);
router.get('/monthly', ratingController.getMonthlyLeaderboard);
router.get('/topic/:categoryId', ratingController.getTopicWiseLeaderboard);
router.get('/language/:language', ratingController.getLanguageWiseLeaderboard);
router.get('/country/:country', ratingController.getCountryLeaderboard);
router.get('/user/:userId/rank', ratingController.getUserRank);

export { router as leaderboardRoutes };



