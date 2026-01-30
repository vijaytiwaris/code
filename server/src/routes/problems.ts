/**
 * Problems Routes
 * 
 * API endpoints for problem management
 */

import { Router } from 'express';
import { problemController } from '@/controllers/problemController';
import { authenticate } from '@/middleware/auth';
import { authorize } from '@/middleware/auth';

const router = Router();

// Public routes
router.get('/', problemController.getAll);
router.get('/categories', problemController.getCategories);
router.get('/slug/:slug', problemController.getBySlug);
router.get('/:id', problemController.getById);
router.get('/:id/hints', problemController.getHints);
router.get('/:id/related', problemController.getRelated);

// Protected routes (authenticated users can view test cases)
router.get('/:id/test-cases', authenticate, problemController.getTestCases);

// Admin only routes
router.post('/batch', authenticate, authorize('admin'), problemController.createBatch);
router.post('/', authenticate, authorize('admin'), problemController.create);
router.put('/:id', authenticate, authorize('admin'), problemController.update);
router.delete('/:id', authenticate, authorize('admin'), problemController.delete);

// Admin category management routes
router.post('/categories', authenticate, authorize('admin'), problemController.createCategory);
router.put('/categories/:id', authenticate, authorize('admin'), problemController.updateCategory);
router.delete('/categories/:id', authenticate, authorize('admin'), problemController.deleteCategory);

export { router as problemRoutes };

