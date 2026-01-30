/**
 * Discussion Controller - Request/Response Handler
 * 
 * Handles HTTP requests for discussion-related endpoints
 */

import { Request, Response } from 'express';
import { discussionService } from '@/services/discussionService';
import { discussionCommentRepository } from '@/repositories/discussionCommentRepository';
import { sendSuccess, sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { RequestWithUser } from '@/types/common';

class DiscussionController {
  /**
   * GET /api/discussions/problem/:problemId - Get problem discussions
   */
  getByProblemId = async (req: Request, res: Response): Promise<void> => {
    try {
      const { problemId } = req.params;
      const filters = {
        discussionType: req.query.discussionType as any,
        isPinned: req.query.isPinned === 'true' ? true : req.query.isPinned === 'false' ? false : undefined,
        isBestAnswer: req.query.isBestAnswer === 'true' ? true : req.query.isBestAnswer === 'false' ? false : undefined,
        sortBy: req.query.sortBy as any,
        page: req.query.page ? parseInt(req.query.page as string, 10) : undefined,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : undefined,
      };

      const discussions = await discussionService.getDiscussionsByProblemId(problemId, filters);
      sendSuccess(res, discussions, 'Discussions fetched successfully');
    } catch (error: any) {
      logger.error('Get discussions by problem ID error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/discussions/:id - Get discussion by ID
   */
  getById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const discussion = await discussionService.getDiscussionById(id);
      sendSuccess(res, discussion, 'Discussion fetched successfully');
    } catch (error: any) {
      logger.error('Get discussion by ID error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/discussions - Create discussion
   */
  create = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const discussion = await discussionService.createDiscussion({
        ...req.body,
        userId,
      });
      sendSuccess(res, discussion, 'Discussion created successfully', HttpStatus.CREATED);
    } catch (error: any) {
      logger.error('Create discussion error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * PUT /api/discussions/:id - Update discussion
   */
  update = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = req.user?.id;
      
      // Verify ownership (optional - can be done in service layer)
      const discussion = await discussionService.getDiscussionById(id);
      if (discussion.userId !== userId) {
        sendError(res, 'Not authorized to update this discussion', HttpStatus.FORBIDDEN);
        return;
      }

      const updatedDiscussion = await discussionService.updateDiscussion(id, req.body);
      sendSuccess(res, updatedDiscussion, 'Discussion updated successfully');
    } catch (error: any) {
      logger.error('Update discussion error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * DELETE /api/discussions/:id - Delete discussion
   */
  delete = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = req.user?.id;
      
      // Verify ownership
      const discussion = await discussionService.getDiscussionById(id);
      if (discussion.userId !== userId) {
        sendError(res, 'Not authorized to delete this discussion', HttpStatus.FORBIDDEN);
        return;
      }

      await discussionService.deleteDiscussion(id);
      sendSuccess(res, null, 'Discussion deleted successfully');
    } catch (error: any) {
      logger.error('Delete discussion error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/discussions/:id/comments - Get discussion comments
   */
  getComments = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const comments = await discussionCommentRepository.getByDiscussionId(id);
      sendSuccess(res, comments, 'Comments fetched successfully');
    } catch (error: any) {
      logger.error('Get comments error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/discussions/:id/comments - Add comment
   */
  addComment = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const comment = await discussionService.addComment(id, {
        ...req.body,
        userId,
      });
      sendSuccess(res, comment, 'Comment added successfully', HttpStatus.CREATED);
    } catch (error: any) {
      logger.error('Add comment error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * PUT /api/comments/:id - Update comment
   */
  updateComment = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = req.user?.id;
      
      // Verify ownership
      const comment = await discussionCommentRepository.getById(id);
      if (!comment) {
        sendError(res, 'Comment not found', HttpStatus.NOT_FOUND);
        return;
      }
      
      if (comment.userId !== userId) {
        sendError(res, 'Not authorized to update this comment', HttpStatus.FORBIDDEN);
        return;
      }

      const updatedComment = await discussionService.updateComment(id, req.body);
      sendSuccess(res, updatedComment, 'Comment updated successfully');
    } catch (error: any) {
      logger.error('Update comment error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * DELETE /api/comments/:id - Delete comment
   */
  deleteComment = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = req.user?.id;
      
      // Verify ownership
      const comment = await discussionCommentRepository.getById(id);
      if (!comment) {
        sendError(res, 'Comment not found', HttpStatus.NOT_FOUND);
        return;
      }
      
      if (comment.userId !== userId) {
        sendError(res, 'Not authorized to delete this comment', HttpStatus.FORBIDDEN);
        return;
      }

      await discussionService.deleteComment(id);
      sendSuccess(res, null, 'Comment deleted successfully');
    } catch (error: any) {
      logger.error('Delete comment error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/discussions/:id/upvote - Upvote discussion
   */
  upvote = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      await discussionService.upvoteDiscussion(id, userId);
      sendSuccess(res, null, 'Discussion upvoted successfully');
    } catch (error: any) {
      logger.error('Upvote discussion error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/discussions/:id/downvote - Downvote discussion
   */
  downvote = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      await discussionService.downvoteDiscussion(id, userId);
      sendSuccess(res, null, 'Discussion downvoted successfully');
    } catch (error: any) {
      logger.error('Downvote discussion error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };
}

export const discussionController = new DiscussionController();



