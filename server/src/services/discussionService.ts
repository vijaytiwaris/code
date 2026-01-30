/**
 * Discussion Service - Business Logic Layer
 * 
 * Orchestrates discussion-related operations
 */

import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import {
  Discussion,
  DiscussionComment,
  CreateDiscussionData,
  UpdateDiscussionData,
  CreateCommentData,
  UpdateCommentData,
  DiscussionFilters,
} from '@/types/community';
import { query } from '@/config/database';
import { discussionRepository } from '@/repositories/discussionRepository';
import { discussionCommentRepository } from '@/repositories/discussionCommentRepository';
import { voteRepository } from '@/repositories/voteRepository';

class DiscussionService {
  /**
   * Get discussions by problem ID
   */
  async getDiscussionsByProblemId(problemId: string, filters?: DiscussionFilters): Promise<Discussion[]> {
    try {
      const discussions = await discussionRepository.getByProblemId(problemId, filters);
      
      // Increment views count for each discussion (async, don't wait)
      discussions.forEach((discussion) => {
        discussionRepository.incrementViewsCount(discussion.id).catch((err) => {
          logger.error('Failed to increment views count:', err);
        });
      });

      return discussions;
    } catch (error: any) {
      logger.error('Error fetching discussions:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to fetch discussions',
      };
    }
  }

  /**
   * Get discussion by ID
   */
  async getDiscussionById(id: string): Promise<Discussion> {
    try {
      const discussion = await discussionRepository.getById(id);

      if (!discussion) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Discussion not found',
        };
      }

      // Increment views count (async, don't wait)
      discussionRepository.incrementViewsCount(id).catch((err) => {
        logger.error('Failed to increment views count:', err);
      });

      return discussion;
    } catch (error: any) {
      if (error.statusCode) {
        throw error;
      }
      logger.error('Error fetching discussion:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch discussion',
      };
    }
  }

  /**
   * Create discussion
   */
  async createDiscussion(data: CreateDiscussionData): Promise<Discussion> {
    try {
      return await discussionRepository.create(data);
    } catch (error: any) {
      logger.error('Error creating discussion:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to create discussion',
      };
    }
  }

  /**
   * Update discussion
   */
  async updateDiscussion(id: string, data: UpdateDiscussionData): Promise<Discussion> {
    try {
      return await discussionRepository.update(id, data);
    } catch (error: any) {
      logger.error('Error updating discussion:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to update discussion',
      };
    }
  }

  /**
   * Delete discussion
   */
  async deleteDiscussion(id: string): Promise<void> {
    try {
      await discussionRepository.softDelete(id);
    } catch (error: any) {
      logger.error('Error deleting discussion:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to delete discussion',
      };
    }
  }

  /**
   * Add comment to discussion
   */
  async addComment(discussionId: string, data: CreateCommentData): Promise<DiscussionComment> {
    try {
      // Verify discussion exists
      const discussion = await discussionRepository.getById(discussionId);
      if (!discussion) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Discussion not found',
        };
      }

      // Create comment
      const comment = await discussionCommentRepository.create({
        ...data,
        discussionId,
      });

      // Increment replies count
      await discussionRepository.incrementRepliesCount(discussionId);

      return comment;
    } catch (error: any) {
      logger.error('Error adding comment:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to add comment',
      };
    }
  }

  /**
   * Update comment
   */
  async updateComment(commentId: string, data: UpdateCommentData): Promise<DiscussionComment> {
    try {
      return await discussionCommentRepository.update(commentId, data);
    } catch (error: any) {
      logger.error('Error updating comment:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to update comment',
      };
    }
  }

  /**
   * Delete comment
   */
  async deleteComment(commentId: string): Promise<void> {
    try {
      // Get comment to find discussion ID
      const comment = await discussionCommentRepository.getById(commentId);
      if (!comment) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Comment not found',
        };
      }

      // Soft delete comment
      await discussionCommentRepository.softDelete(commentId);

      // Decrement replies count
      await discussionRepository.decrementRepliesCount(comment.discussionId);
    } catch (error: any) {
      logger.error('Error deleting comment:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to delete comment',
      };
    }
  }

  /**
   * Upvote discussion
   */
  async upvoteDiscussion(discussionId: string, userId: string): Promise<void> {
    try {
      await this.toggleVote(discussionId, null, userId, 'upvote');
    } catch (error: any) {
      if (error.voteRemoved) {
        // Vote was removed, that's okay
        return;
      }
      throw error;
    }
  }

  /**
   * Downvote discussion
   */
  async downvoteDiscussion(discussionId: string, userId: string): Promise<void> {
    try {
      await this.toggleVote(discussionId, null, userId, 'downvote');
    } catch (error: any) {
      if (error.voteRemoved) {
        // Vote was removed, that's okay
        return;
      }
      throw error;
    }
  }

  /**
   * Toggle vote and update counts
   */
  private async toggleVote(
    discussionId: string | null,
    commentId: string | null,
    userId: string,
    voteType: 'upvote' | 'downvote'
  ): Promise<void> {
    try {
      const existingVote = await voteRepository.getByUserAndTarget(
        userId,
        discussionId || undefined,
        commentId || undefined
      );

      let voteChange = 0;
      let downvoteChange = 0;

      if (existingVote) {
        if (existingVote.voteType === voteType) {
          // Remove vote - toggle off
          await voteRepository.delete(existingVote.id);
          voteChange = existingVote.voteType === 'upvote' ? -1 : 0;
          downvoteChange = existingVote.voteType === 'downvote' ? -1 : 0;
        } else {
          // Change vote type - update existing vote
          await voteRepository.delete(existingVote.id);
          await voteRepository.create({
            userId,
            discussionId: discussionId || null,
            commentId: commentId || null,
            voteType,
          });
          
          // Update counts: remove old vote, add new vote
          if (existingVote.voteType === 'upvote') {
            voteChange = -1;
          } else {
            downvoteChange = -1;
          }
          
          if (voteType === 'upvote') {
            voteChange = 1;
          } else {
            downvoteChange = 1;
          }
        }
      } else {
        // Create new vote
        await voteRepository.create({
          userId,
          discussionId: discussionId || null,
          commentId: commentId || null,
          voteType,
        });
        
        voteChange = voteType === 'upvote' ? 1 : 0;
        downvoteChange = voteType === 'downvote' ? 1 : 0;
      }

      // Update vote counts
      if (discussionId) {
        if (voteChange !== 0) {
          await this.updateDiscussionVoteCount(discussionId, voteChange, 0);
        }
        if (downvoteChange !== 0) {
          await this.updateDiscussionVoteCount(discussionId, 0, downvoteChange);
        }
      } else if (commentId) {
        // Update comment vote counts (if needed in future)
        // For now, we'll just log it
        logger.info(`Comment vote count update needed for comment ${commentId}`);
      }
    } catch (error: any) {
      logger.error('Error toggling vote:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to toggle vote',
      };
    }
  }

  /**
   * Update discussion vote counts
   */
  private async updateDiscussionVoteCount(
    discussionId: string,
    upvoteChange: number,
    downvoteChange: number
  ): Promise<void> {
    try {
      if (upvoteChange !== 0) {
        await query(
          `UPDATE community.discussions
          SET upvotes_count = GREATEST(upvotes_count + $1, 0), updated_at = CURRENT_TIMESTAMP
          WHERE id = $2`,
          [upvoteChange, discussionId]
        );
      }
      
      if (downvoteChange !== 0) {
        await query(
          `UPDATE community.discussions
          SET downvotes_count = GREATEST(downvotes_count + $1, 0), updated_at = CURRENT_TIMESTAMP
          WHERE id = $2`,
          [downvoteChange, discussionId]
        );
      }
    } catch (error: any) {
      logger.error('Error updating vote counts:', error);
    }
  }
}

export const discussionService = new DiscussionService();

