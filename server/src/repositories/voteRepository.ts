/**
 * Vote Repository - Data Access Layer
 * 
 * Handles data access for community.votes table
 */

import { query } from '@/config/database';
import { Vote, CreateVoteData } from '@/types/community';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import {
  mapVoteRowToVote,
  mapCreateVoteDataToRow,
} from '@/models/Discussion';

class VoteRepository {
  /**
   * Get votes by discussion ID
   */
  async getByDiscussionId(discussionId: string): Promise<Vote[]> {
    try {
      const result = await query(
        `SELECT * FROM community.votes 
        WHERE discussion_id = $1
        ORDER BY created_at DESC`,
        [discussionId]
      );

      return result.rows.map((row) => mapVoteRowToVote(row));
    } catch (error: any) {
      logger.error('Get votes by discussion ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch votes',
      };
    }
  }

  /**
   * Get votes by comment ID
   */
  async getByCommentId(commentId: string): Promise<Vote[]> {
    try {
      const result = await query(
        `SELECT * FROM community.votes 
        WHERE comment_id = $1
        ORDER BY created_at DESC`,
        [commentId]
      );

      return result.rows.map((row) => mapVoteRowToVote(row));
    } catch (error: any) {
      logger.error('Get votes by comment ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch votes',
      };
    }
  }

  /**
   * Get vote by user and discussion/comment
   */
  async getByUserAndTarget(userId: string, discussionId?: string, commentId?: string): Promise<Vote | null> {
    try {
      let queryText = `SELECT * FROM community.votes WHERE user_id = $1`;
      const values: any[] = [userId];
      let paramIndex = 2;

      if (discussionId) {
        queryText += ` AND discussion_id = $${paramIndex++}`;
        values.push(discussionId);
      }

      if (commentId) {
        queryText += ` AND comment_id = $${paramIndex++}`;
        values.push(commentId);
      }

      const result = await query(queryText, values);

      if (result.rows.length === 0) {
        return null;
      }

      return mapVoteRowToVote(result.rows[0]);
    } catch (error: any) {
      logger.error('Get vote by user and target error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch vote',
      };
    }
  }

  /**
   * Create vote
   */
  async create(data: CreateVoteData): Promise<Vote> {
    try {
      const row = mapCreateVoteDataToRow(data);
      
      const result = await query(
        `INSERT INTO community.votes (
          user_id, discussion_id, comment_id, vote_type
        )
        VALUES ($1, $2, $3, $4)
        RETURNING *`,
        [
          row.user_id,
          row.discussion_id,
          row.comment_id,
          row.vote_type,
        ]
      );

      return mapVoteRowToVote(result.rows[0]);
    } catch (error: any) {
      logger.error('Create vote error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create vote',
      };
    }
  }

  /**
   * Delete vote
   */
  async delete(voteId: string): Promise<void> {
    try {
      const result = await query(
        `DELETE FROM community.votes WHERE id = $1`,
        [voteId]
      );

      if (result.rowCount === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Vote not found',
        };
      }
    } catch (error: any) {
      logger.error('Delete vote error:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to delete vote',
      };
    }
  }

  /**
   * Toggle vote (upvote/downvote) for discussion or comment
   */
  async toggleVote(discussionId: string | null, commentId: string | null, userId: string, voteType: 'upvote' | 'downvote'): Promise<Vote> {
    try {
      if (!discussionId && !commentId) {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Either discussionId or commentId must be provided',
        };
      }

      // Check if vote already exists
      const existingVote = await this.getByUserAndTarget(userId, discussionId || undefined, commentId || undefined);

      if (existingVote) {
        // If same vote type, remove it
        if (existingVote.voteType === voteType) {
          await this.delete(existingVote.id);
          // Return a deleted vote representation (or handle differently)
          throw {
            statusCode: HttpStatus.OK,
            message: 'Vote removed',
            voteRemoved: true,
          };
        } else {
          // Update vote type
          const result = await query(
            `UPDATE community.votes
            SET vote_type = $1
            WHERE id = $2
            RETURNING *`,
            [voteType, existingVote.id]
          );
          return mapVoteRowToVote(result.rows[0]);
        }
      } else {
        // Create new vote
        return await this.create({
          userId,
          discussionId: discussionId || null,
          commentId: commentId || null,
          voteType,
        });
      }
    } catch (error: any) {
      if (error.voteRemoved) {
        throw error; // Re-throw to handle vote removal
      }
      logger.error('Toggle vote error:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to toggle vote',
      };
    }
  }
}

export const voteRepository = new VoteRepository();



