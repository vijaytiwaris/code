/**
 * Gamification Routes
 * 
 * API routes for gamification system
 */

import { Router } from 'express';
import { gamificationController } from '@/controllers/gamificationController';
import { authenticate } from '@/middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

// GET /api/gamification - Get user gamification data
router.get('/', gamificationController.getGamification);

// GET /api/gamification/badges - Get user badges
router.get('/badges', gamificationController.getBadges);

// GET /api/gamification/goals - Get user learning goals
router.get('/goals', gamificationController.getGoals);

// POST /api/gamification/goals - Create learning goal
router.post('/goals', gamificationController.createGoal);

// PUT /api/gamification/goals/:id - Update learning goal
router.put('/goals/:id', gamificationController.updateGoal);

// DELETE /api/gamification/goals/:id - Delete learning goal
router.delete('/goals/:id', gamificationController.deleteGoal);

export default router;



