/**
 * System Routes
 * 
 * API routes for system features
 */

import { Router } from 'express';
import { getPerformanceStats } from '@/middleware/performanceMonitoring';
import { systemController } from '@/controllers/systemController';
import { authenticate } from '@/middleware/auth';

const router = Router();

// Video Solutions routes (public for GET, protected for POST/PUT/DELETE)
router.get('/video-solutions/problem/:problemId', systemController.getVideoSolutionsByProblem);
router.get('/video-solutions/:id', systemController.getVideoSolutionById);
router.post('/video-solutions/:id/view', systemController.incrementVideoViews);
router.get('/video-solutions/:id/qualities', systemController.getAvailableQualities);

// Protected routes
router.use(authenticate);

// Video Solutions (protected)
router.post('/video-solutions', systemController.createVideoSolution);
router.put('/video-solutions/:id', systemController.updateVideoSolution);
router.delete('/video-solutions/:id', systemController.deleteVideoSolution);
router.post('/video-solutions/:id/transcript', systemController.generateTranscript);
router.post('/video-solutions/:id/chapters', systemController.generateChapters);
router.get('/video-solutions/:id/progress', systemController.getVideoProgress);
router.put('/video-solutions/:id/progress', systemController.updateVideoProgress);

// Saved Searches (protected)
router.get('/saved-searches', systemController.getSavedSearches);
router.post('/saved-searches', systemController.createSavedSearch);
router.delete('/saved-searches/:id', systemController.deleteSavedSearch);

// API Keys (protected)
router.get('/api-keys', systemController.getApiKeys);
router.post('/api-keys', systemController.createApiKey);
router.put('/api-keys/:id/revoke', systemController.revokeApiKey);

// Audit Logs (protected)
router.get('/audit-logs/user/:userId', systemController.getAuditLogsByUser);
router.get('/audit-logs/action/:actionType', systemController.getAuditLogsByAction);

// Performance stats (protected)
router.get('/performance', getPerformanceStats);

export default router;

