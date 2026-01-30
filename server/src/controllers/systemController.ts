/**
 * System Controller - Request/Response Handler
 * 
 * Handles HTTP requests for system features endpoints
 */

import { Request, Response } from 'express';
import { videoSolutionService } from '@/services/videoSolutionService';
import { savedSearchService } from '@/services/savedSearchService';
import { apiKeyService } from '@/services/apiKeyService';
import { auditLogService } from '@/services/auditLogService';
import { sendSuccess, sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { RequestWithUser } from '@/types/common';

class SystemController {
  // ============================================================================
  // Video Solutions
  // ============================================================================

  /**
   * GET /api/video-solutions/problem/:problemId - Get video solutions by problem ID
   */
  getVideoSolutionsByProblem = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { problemId } = req.params;
      if (!problemId) {
        sendError(res, 'Problem ID is required', HttpStatus.BAD_REQUEST);
        return;
      }

      const userId = req.user?.id;
      const videos = await videoSolutionService.getByProblemId(problemId, userId);
      sendSuccess(res, videos, 'Video solutions fetched successfully');
    } catch (error: any) {
      logger.error('Get video solutions error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/video-solutions/:id - Get video solution by ID
   */
  getVideoSolutionById = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      if (!id) {
        sendError(res, 'Video solution ID is required', HttpStatus.BAD_REQUEST);
        return;
      }

      const userId = req.user?.id;
      const video = await videoSolutionService.getById(id, userId);
      sendSuccess(res, video, 'Video solution fetched successfully');
    } catch (error: any) {
      logger.error('Get video solution error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/video-solutions - Create video solution
   */
  createVideoSolution = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id || null;
      const {
        problemId,
        videoUrl,
        videoTitle,
        videoDescription,
        videoDuration,
        videoQuality,
        videoLanguage,
        isPremium,
      } = req.body;

      if (!problemId || !videoUrl) {
        sendError(res, 'Problem ID and video URL are required', HttpStatus.BAD_REQUEST);
        return;
      }

      const video = await videoSolutionService.create(
        {
          problemId,
          videoUrl,
          videoTitle: videoTitle || null,
          videoDescription: videoDescription || null,
          videoDuration: videoDuration || null,
          videoQuality: videoQuality || null,
          videoLanguage: videoLanguage || 'en',
          isPremium: isPremium !== undefined ? isPremium : true,
        },
        userId
      );

      sendSuccess(res, video, 'Video solution created successfully');
    } catch (error: any) {
      logger.error('Create video solution error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * PUT /api/video-solutions/:id - Update video solution
   */
  updateVideoSolution = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { id } = req.params;
      const {
        videoUrl,
        videoTitle,
        videoDescription,
        videoDuration,
        videoQuality,
        videoLanguage,
        isPremium,
      } = req.body;

      const video = await videoSolutionService.update(
        id,
        {
          videoUrl,
          videoTitle: videoTitle !== undefined ? videoTitle : undefined,
          videoDescription: videoDescription !== undefined ? videoDescription : undefined,
          videoDuration: videoDuration !== undefined ? videoDuration : undefined,
          videoQuality: videoQuality !== undefined ? videoQuality : undefined,
          videoLanguage: videoLanguage !== undefined ? videoLanguage : undefined,
          isPremium: isPremium !== undefined ? isPremium : undefined,
        },
        userId
      );

      sendSuccess(res, video, 'Video solution updated successfully');
    } catch (error: any) {
      logger.error('Update video solution error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * DELETE /api/video-solutions/:id - Delete video solution
   */
  deleteVideoSolution = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { id } = req.params;
      await videoSolutionService.delete(id, userId);
      sendSuccess(res, null, 'Video solution deleted successfully');
    } catch (error: any) {
      logger.error('Delete video solution error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/video-solutions/:id/view - Increment views
   */
  incrementVideoViews = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      await videoSolutionService.incrementViews(id);
      sendSuccess(res, null, 'Views incremented');
    } catch (error: any) {
      logger.error('Increment views error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/video-solutions/:id/qualities - Get available video qualities
   */
  getAvailableQualities = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      if (!id) {
        sendError(res, 'Video solution ID is required', HttpStatus.BAD_REQUEST);
        return;
      }

      const qualities = await videoSolutionService.getAvailableQualities(id);
      sendSuccess(res, qualities, 'Available qualities fetched successfully');
    } catch (error: any) {
      logger.error('Get available qualities error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/video-solutions/:id/transcript - Generate transcript
   */
  generateTranscript = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { id } = req.params;
      if (!id) {
        sendError(res, 'Video solution ID is required', HttpStatus.BAD_REQUEST);
        return;
      }

      const transcript = await videoSolutionService.generateTranscript(id);
      sendSuccess(res, { transcript }, 'Transcript generated successfully');
    } catch (error: any) {
      logger.error('Generate transcript error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/video-solutions/:id/chapters - Generate chapters
   */
  generateChapters = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { id } = req.params;
      if (!id) {
        sendError(res, 'Video solution ID is required', HttpStatus.BAD_REQUEST);
        return;
      }

      const chapters = await videoSolutionService.generateChapters(id);
      sendSuccess(res, { chapters }, 'Chapters generated successfully');
    } catch (error: any) {
      logger.error('Generate chapters error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/video-solutions/:id/progress - Get video progress
   */
  getVideoProgress = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { id } = req.params;
      if (!id) {
        sendError(res, 'Video solution ID is required', HttpStatus.BAD_REQUEST);
        return;
      }

      const progress = await videoSolutionService.getVideoProgress(userId, id);
      sendSuccess(res, progress, 'Video progress fetched successfully');
    } catch (error: any) {
      logger.error('Get video progress error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * PUT /api/video-solutions/:id/progress - Update video progress
   */
  updateVideoProgress = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { id } = req.params;
      const { currentTime, watchedDuration } = req.body;

      if (!id) {
        sendError(res, 'Video solution ID is required', HttpStatus.BAD_REQUEST);
        return;
      }

      if (currentTime === undefined || watchedDuration === undefined) {
        sendError(res, 'Current time and watched duration are required', HttpStatus.BAD_REQUEST);
        return;
      }

      const progress = await videoSolutionService.updateVideoProgress(
        userId,
        id,
        currentTime,
        watchedDuration
      );
      sendSuccess(res, progress, 'Video progress updated successfully');
    } catch (error: any) {
      logger.error('Update video progress error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  // ============================================================================
  // Saved Searches
  // ============================================================================

  /**
   * GET /api/saved-searches - Get user saved searches
   */
  getSavedSearches = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const searches = await savedSearchService.getByUserId(userId);
      sendSuccess(res, searches, 'Saved searches fetched successfully');
    } catch (error: any) {
      logger.error('Get saved searches error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/saved-searches - Create saved search
   */
  createSavedSearch = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { searchName, searchQuery, searchFilters } = req.body;

      if (!searchQuery) {
        sendError(res, 'Search query is required', HttpStatus.BAD_REQUEST);
        return;
      }

      const search = await savedSearchService.create({
        userId,
        searchName: searchName || null,
        searchQuery,
        searchFilters: searchFilters || null,
      });

      sendSuccess(res, search, 'Saved search created successfully');
    } catch (error: any) {
      logger.error('Create saved search error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * DELETE /api/saved-searches/:id - Delete saved search
   */
  deleteSavedSearch = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { id } = req.params;
      await savedSearchService.delete(id, userId);
      sendSuccess(res, null, 'Saved search deleted successfully');
    } catch (error: any) {
      logger.error('Delete saved search error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  // ============================================================================
  // API Keys
  // ============================================================================

  /**
   * GET /api/api-keys - Get user API keys
   */
  getApiKeys = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const apiKeys = await apiKeyService.getByUserId(userId);
      sendSuccess(res, apiKeys, 'API keys fetched successfully');
    } catch (error: any) {
      logger.error('Get API keys error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/api-keys - Create API key
   */
  createApiKey = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { keyName, permissions, rateLimitPerHour, expiresAt } = req.body;

      const result = await apiKeyService.create({
        userId,
        keyName: keyName || null,
        permissions: permissions || null,
        rateLimitPerHour: rateLimitPerHour || 1000,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      });

      // Return API key with plain key (only shown once)
      sendSuccess(
        res,
        {
          ...result.apiKey,
          apiKey: result.plainKey, // Include plain key only on creation
        },
        'API key created successfully. Save this key as it will not be shown again.'
      );
    } catch (error: any) {
      logger.error('Create API key error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * PUT /api/api-keys/:id/revoke - Revoke API key
   */
  revokeApiKey = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { id } = req.params;
      await apiKeyService.revoke(id, userId);
      sendSuccess(res, null, 'API key revoked successfully');
    } catch (error: any) {
      logger.error('Revoke API key error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  // ============================================================================
  // Audit Logs (Admin only)
  // ============================================================================

  /**
   * GET /api/audit-logs/user/:userId - Get audit logs by user ID
   */
  getAuditLogsByUser = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      // Only allow users to see their own logs, or admin to see any
      const targetUserId = req.params.userId;
      if (targetUserId !== userId) {
        // TODO: Add admin check
        sendError(res, 'Unauthorized', HttpStatus.FORBIDDEN);
        return;
      }

      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 100;
      const logs = await auditLogService.getByUserId(targetUserId, limit);
      sendSuccess(res, logs, 'Audit logs fetched successfully');
    } catch (error: any) {
      logger.error('Get audit logs error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/audit-logs/action/:actionType - Get audit logs by action type
   */
  getAuditLogsByAction = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      // TODO: Add admin check
      const { actionType } = req.params;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 100;
      const logs = await auditLogService.getByAction(actionType, limit);
      sendSuccess(res, logs, 'Audit logs fetched successfully');
    } catch (error: any) {
      logger.error('Get audit logs error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };
}

export const systemController = new SystemController();

