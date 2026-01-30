/**
 * Search Routes
 * 
 * API routes for search and discovery features
 */

import { Router } from 'express';
import { searchController } from '@/controllers/searchController';
import { authenticate } from '@/middleware/auth';

const router = Router();

// Search routes (public)
router.get('/problems', searchController.searchProblems);
router.get('/users', searchController.searchUsers);

// Discovery routes (public)
router.get('/trending', searchController.getTrendingProblems);
router.get('/most-solved', searchController.getMostSolvedProblems);
router.get('/recent', searchController.getRecentlyAddedProblems);
router.get('/editors-picks', searchController.getEditorsPicks);
router.get('/similar/:problemId', searchController.getSimilarProblems);
router.get('/top-performers', searchController.getTopPerformers);
router.get('/most-active', searchController.getMostActiveUsers);
router.get('/contributors', searchController.getContributors);

// Protected discovery routes
router.use(authenticate);
router.get('/recommended', searchController.getRecommendedProblems);
router.get('/follow-suggestions', searchController.getFollowSuggestions);

export default router;



