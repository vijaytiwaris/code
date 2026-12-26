/**
 * System Routes
 * 
 * API routes for system features
 */

import { Router } from 'express';
import { getPerformanceStats } from '@/middleware/performanceMonitoring';
import { systemController } from '@/controllers/systemController';
import { authenticate, authorize } from '@/middleware/auth';

const router = Router();

// Video Solutions routes (public for GET, protected for POST/PUT/DELETE)
router.get('/video-solutions/problem/:problemId', systemController.getVideoSolutionsByProblem);
router.get('/video-solutions/:id', systemController.getVideoSolutionById);
router.post('/video-solutions/:id/view', systemController.incrementVideoViews);
router.get('/video-solutions/:id/qualities', systemController.getAvailableQualities);

// Protected routes
router.use('/saved-searches', authenticate);
router.use('/api-keys', authenticate);
router.use('/audit-logs', authenticate);

// Video Solutions (protected mutations)
router.post('/video-solutions', authenticate, authorize('admin'), systemController.createVideoSolution);
router.put('/video-solutions/:id', authenticate, authorize('admin'), systemController.updateVideoSolution);
router.delete('/video-solutions/:id', authenticate, authorize('admin'), systemController.deleteVideoSolution);
router.post('/video-solutions/:id/transcript', authenticate, authorize('admin'), systemController.generateTranscript);
router.post('/video-solutions/:id/chapters', authenticate, authorize('admin'), systemController.generateChapters);
router.get('/video-solutions/:id/progress', authenticate, systemController.getVideoProgress);
router.put('/video-solutions/:id/progress', authenticate, systemController.updateVideoProgress);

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
router.get('/performance', authenticate, getPerformanceStats);

export default router;

