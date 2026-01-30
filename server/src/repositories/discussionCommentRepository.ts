/**
 * Discussion Comment Repository - Data Access Layer
 * 
 * Handles data access for community.discussion_comments table
 */

import { query } from '@/config/database';
import { DiscussionComment, CreateCommentData, UpdateCommentData } from '@/types/community';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import {
  mapDiscussionCommentRowToDiscussionComment,
  mapCreateCommentDataToRow,
  mapUpdateCommentDataToRow,
} from '@/models/Discussion';

class DiscussionCommentRepository {
  /**
   * Get comments by discussion ID (with threading)
   */
  async getByDiscussionId(discussionId: string): Promise<DiscussionComment[]> {
    try {
      const result = await query(
        `SELECT * FROM community.discussion_comments 
        WHERE discussion_id = $1 AND status = 'active'
        ORDER BY created_at ASC`,
        [discussionId]
      );

      return result.rows.map((row) => mapDiscussionCommentRowToDiscussionComment(row));
    } catch (error: any) {
      logger.error('Get comments by discussion ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch comments',
      };
    }
  }

  /**
   * Get comment by ID
   */
  async getById(id: string): Promise<DiscussionComment | null> {
    try {
      const result = await query(
        `SELECT * FROM community.discussion_comments WHERE id = $1`,
        [id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapDiscussionCommentRowToDiscussionComment(result.rows[0]);
    } catch (error: any) {
      logger.error('Get comment by ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch comment',
      };
    }
  }

  /**
   * Create comment
   */
  async create(data: CreateCommentData): Promise<DiscussionComment> {
    try {
      const row = mapCreateCommentDataToRow(data);
      
      const result = await query(
        `INSERT INTO community.discussion_comments (
          discussion_id, user_id, parent_comment_id, comment_content
        )
        VALUES ($1, $2, $3, $4)
        RETURNING *`,
        [
          row.discussion_id,
          row.user_id,
          row.parent_comment_id,
          row.comment_content,
        ]
      );

      return mapDiscussionCommentRowToDiscussionComment(result.rows[0]);
    } catch (error: any) {
      logger.error('Create comment error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create comment',
      };
    }
  }

  /**
   * Update comment
   */
  async update(id: string, data: UpdateCommentData): Promise<DiscussionComment> {
    try {
      const updateRow = mapUpdateCommentDataToRow(data);
      const setClause: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      Object.entries(updateRow).forEach(([key, value]) => {
        setClause.push(`${key} = $${paramIndex}`);
        values.push(value);
        paramIndex++;
      });

      if (setClause.length === 0) {
        return await this.getById(id) as DiscussionComment;
      }

      setClause.push(`updated_at = CURRENT_TIMESTAMP`);
      values.push(id);

      const result = await query(
        `UPDATE community.discussion_comments
        SET ${setClause.join(', ')}
        WHERE id = $${paramIndex}
        RETURNING *`,
        values
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Comment not found',
        };
      }

      return mapDiscussionCommentRowToDiscussionComment(result.rows[0]);
    } catch (error: any) {
      logger.error('Update comment error:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to update comment',
      };
    }
  }

  /**
   * Soft delete comment
   */
  async softDelete(id: string): Promise<void> {
    try {
      const result = await query(
        `UPDATE community.discussion_comments
        SET status = 'deleted', updated_at = CURRENT_TIMESTAMP
        WHERE id = $1`,
        [id]
      );

      if (result.rowCount === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Comment not found',
        };
      }
    } catch (error: any) {
      logger.error('Soft delete comment error:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to delete comment',
      };
    }
  }
}

export const discussionCommentRepository = new DiscussionCommentRepository();



