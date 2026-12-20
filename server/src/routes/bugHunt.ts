/**
 * Bug Hunt Routes
 * 
 * API routes for F4 Bug Hunt Challenges and Attempts
 */

import { Router } from 'express';
import { bugHuntController } from '@/controllers/bugHuntController';
import { authenticate, optionalAuth } from '@/middleware/auth';

const router = Router();

// GET /api/bug-hunt/skills - My skill profile by bug category (protected)
router.get('/skills', authenticate, bugHuntController.getSkills);

// GET /api/bug-hunt/categories - Root-cause categories for the dropdown (public)
router.get('/categories', bugHuntController.getCategories);

// GET /api/bug-hunt/challenges - List challenges (public)
router.get('/challenges', optionalAuth, bugHuntController.getChallenges);

// GET /api/bug-hunt/challenges/:id - Get challenge details (public)
router.get('/challenges/:id', optionalAuth, bugHuntController.getChallengeById);

// POST /api/bug-hunt/challenges/:id/attempts - Submit attempt (protected)
router.post('/challenges/:id/attempts', authenticate, bugHuntController.submitAttempt);

// GET /api/bug-hunt/attempts - Get user attempts (protected)
router.get('/attempts', authenticate, bugHuntController.getUserAttempts);

export default router;
