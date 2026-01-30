/**
 * Discussions Routes
 * 
 * API endpoints for discussion management
 */

import { Router } from 'express';
import { discussionController } from '@/controllers/discussionController';
import { authenticate } from '@/middleware/auth';

const router = Router();

// Public routes
router.get('/problem/:problemId', discussionController.getByProblemId);
router.get('/:id', discussionController.getById);
router.get('/:id/comments', discussionController.getComments);

// Protected routes
router.post('/', authenticate, discussionController.create);
router.put('/:id', authenticate, discussionController.update);
router.delete('/:id', authenticate, discussionController.delete);
router.post('/:id/comments', authenticate, discussionController.addComment);
router.post('/:id/upvote', authenticate, discussionController.upvote);
router.post('/:id/downvote', authenticate, discussionController.downvote);

// Comment routes
router.put('/comments/:id', authenticate, discussionController.updateComment);
router.delete('/comments/:id', authenticate, discussionController.deleteComment);

export { router as discussionRoutes };



