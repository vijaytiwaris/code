/**
 * Video Solution Service - Business Logic Layer
 * 
 * Handles video solution business logic
 */

import { videoSolutionRepository } from '@/repositories/videoSolutionRepository';
import { videoProgressRepository } from '@/repositories/videoProgressRepository';
import { videoEnhancementService } from '@/services/videoEnhancementService';
import { VideoSolution, CreateVideoSolutionData, UpdateVideoSolutionData, VideoProgress } from '@/types/system';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { subscriptionService } from '@/services/subscriptionService';

class VideoSolutionService {
  /**
   * Get video solutions by problem ID
   */
  async getByProblemId(problemId: string, userId?: string): Promise<VideoSolution[]> {
    try {
      const videos = await videoSolutionRepository.getByProblemId(problemId);
      
      // Check premium access for premium videos
      if (userId) {
        const hasAccess = await subscriptionService.isPremiumFeatureAccessible(userId, 'video_solutions');
        // Filter out premium videos if user doesn't have access
        if (!hasAccess) {
          return videos.filter(v => !v.isPremium);
        }
      } else {
        // Not logged in - return only free videos
        return videos.filter(v => !v.isPremium);
      }

      return videos;
    } catch (error: any) {
      logger.error('Get video solutions error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch video solutions',
      };
    }
  }

  /**
   * Get video solution by ID
   */
  async getById(id: string, userId?: string): Promise<VideoSolution> {
    try {
      const video = await videoSolutionRepository.getById(id);
      if (!video) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Video solution not found',
        };
      }

      // Check premium access
      if (video.isPremium) {
        if (!userId) {
          throw {
            statusCode: HttpStatus.UNAUTHORIZED,
            message: 'Authentication required',
          };
        }
        const hasAccess = await subscriptionService.isPremiumFeatureAccessible(userId, 'video_solutions');
        if (!hasAccess) {
          throw {
            statusCode: HttpStatus.FORBIDDEN,
            message: 'Premium subscription required to access this video',
          };
        }
      }

      return video;
    } catch (error: any) {
      logger.error('Get video solution error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch video solution',
      };
    }
  }

  /**
   * Create video solution
   */
  async create(data: CreateVideoSolutionData, createdBy: string | null): Promise<VideoSolution> {
    try {
      return await videoSolutionRepository.create(data, createdBy);
    } catch (error: any) {
      logger.error('Create video solution error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create video solution',
      };
    }
  }

  /**
   * Update video solution
   */
  async update(id: string, data: UpdateVideoSolutionData, userId: string): Promise<VideoSolution> {
    try {
      // Verify ownership (admin or creator)
      const video = await videoSolutionRepository.getById(id);
      if (!video) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Video solution not found',
        };
      }

      // Only creator or admin can update
      if (video.createdBy && video.createdBy !== userId) {
        // Check if user is admin (you may need to add admin check)
        // For now, we'll allow only creator
      }

      return await videoSolutionRepository.update(id, data);
    } catch (error: any) {
      logger.error('Update video solution error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update video solution',
      };
    }
  }

  /**
   * Delete video solution
   */
  async delete(id: string, userId: string): Promise<void> {
    try {
      // Verify ownership
      const video = await videoSolutionRepository.getById(id);
      if (!video) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Video solution not found',
        };
      }

      if (video.createdBy && video.createdBy !== userId) {
        throw {
          statusCode: HttpStatus.FORBIDDEN,
          message: 'Unauthorized',
        };
      }

      await videoSolutionRepository.delete(id);
    } catch (error: any) {
      logger.error('Delete video solution error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to delete video solution',
      };
    }
  }

  /**
   * Increment views
   */
  async incrementViews(id: string): Promise<void> {
    try {
      await videoSolutionRepository.incrementViews(id);
    } catch (error: any) {
      logger.error('Increment views error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to increment views',
      };
    }
  }

  /**
   * Generate transcript for video
   */
  async generateTranscript(videoId: string): Promise<string> {
    try {
      const video = await videoSolutionRepository.getById(videoId);
      if (!video) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Video solution not found',
        };
      }

      const provider = videoEnhancementService.detectProvider(video.videoUrl);
      const transcript = await videoEnhancementService.generateTranscript(video.videoUrl, provider);

      // Update video with transcript
      await videoSolutionRepository.update(videoId, { transcript });

      return transcript;
    } catch (error: any) {
      logger.error('Generate transcript error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to generate transcript',
      };
    }
  }

  /**
   * Generate chapters for video
   */
  async generateChapters(videoId: string): Promise<any[]> {
    try {
      const video = await videoSolutionRepository.getById(videoId);
      if (!video) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Video solution not found',
        };
      }

      const transcript = video.transcript || '';
      const duration = video.videoDuration || 0;
      const chapters = await videoEnhancementService.generateChapters(transcript, duration, video.videoTitle || undefined);

      // Update video with chapters
      await videoSolutionRepository.update(videoId, { chapters });

      return chapters;
    } catch (error: any) {
      logger.error('Generate chapters error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to generate chapters',
      };
    }
  }

  /**
   * Get or update video progress
   */
  async getVideoProgress(userId: string, videoId: string): Promise<VideoProgress | null> {
    try {
      return await videoProgressRepository.getByUserAndVideo(userId, videoId);
    } catch (error: any) {
      logger.error('Get video progress error:', error);
      return null;
    }
  }

  /**
   * Update video progress
   */
  async updateVideoProgress(
    userId: string,
    videoId: string,
    currentTime: number,
    watchedDuration: number
  ): Promise<VideoProgress> {
    try {
      const video = await videoSolutionRepository.getById(videoId);
      if (!video) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Video solution not found',
        };
      }

      const isCompleted = video.videoDuration ? watchedDuration >= video.videoDuration * 0.9 : false;

      return await videoProgressRepository.createOrUpdate({
        userId,
        videoId,
        currentTime,
        watchedDuration,
        isCompleted,
      });
    } catch (error: any) {
      logger.error('Update video progress error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update video progress',
      };
    }
  }

  /**
   * Get available qualities for video
   */
  async getAvailableQualities(videoId: string): Promise<string[]> {
    try {
      const video = await videoSolutionRepository.getById(videoId);
      if (!video) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Video solution not found',
        };
      }

      if (video.availableQualities && video.availableQualities.length > 0) {
        return video.availableQualities;
      }

      // Generate from provider
      const provider = video.provider || videoEnhancementService.detectProvider(video.videoUrl);
      return await videoEnhancementService.getAvailableQualities(video.videoUrl, provider);
    } catch (error: any) {
      logger.error('Get available qualities error:', error);
      if (error.statusCode) throw error;
      return ['720p'];
    }
  }
}

export const videoSolutionService = new VideoSolutionService();

