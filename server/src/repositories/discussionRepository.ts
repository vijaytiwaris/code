/**
 * Discussion Repository - Data Access Layer
 * 
 * Handles data access for community.discussions table
 */

import { query } from '@/config/database';
import { Discussion, CreateDiscussionData, UpdateDiscussionData, DiscussionFilters } from '@/types/community';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import {
  mapDiscussionRowToDiscussion,
  mapCreateDiscussionDataToRow,
  mapUpdateDiscussionDataToRow,
} from '@/models/Discussion';

class DiscussionRepository {
  /**
   * Get discussions by problem ID
   */
  async getByProblemId(problemId: string, filters?: DiscussionFilters): Promise<Discussion[]> {
    try {
      let queryText = `SELECT * FROM community.discussions WHERE problem_id = $1 AND status = 'active'`;
      const values: any[] = [problemId];
      let paramIndex = 2;

      if (filters?.discussionType) {
        queryText += ` AND discussion_type = $${paramIndex++}`;
        values.push(filters.discussionType);
      }

      if (filters?.isPinned !== undefined) {
        queryText += ` AND is_pinned = $${paramIndex++}`;
        values.push(filters.isPinned);
      }

      if (filters?.isBestAnswer !== undefined) {
        queryText += ` AND is_best_answer = $${paramIndex++}`;
        values.push(filters.isBestAnswer);
      }

      // Order by
      switch (filters?.sortBy) {
        case 'oldest':
          queryText += ` ORDER BY created_at ASC`;
          break;
        case 'upvotes':
          queryText += ` ORDER BY upvotes_count DESC, created_at DESC`;
          break;
        case 'replies':
          queryText += ` ORDER BY replies_count DESC, created_at DESC`;
          break;
        case 'newest':
        default:
          queryText += ` ORDER BY is_pinned DESC, created_at DESC`;
      }

      // Pagination
      if (filters?.limit) {
        queryText += ` LIMIT $${paramIndex++}`;
        values.push(filters.limit);
      }

      if (filters?.page && filters?.limit) {
        const offset = (filters.page - 1) * filters.limit;
        queryText += ` OFFSET $${paramIndex++}`;
        values.push(offset);
      }

      const result = await query(queryText, values);
      return result.rows.map((row) => mapDiscussionRowToDiscussion(row));
    } catch (error: any) {
      logger.error('Get discussions by problem ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch discussions',
      };
    }
  }

  /**
   * Get discussion by ID
   */
  async getById(id: string): Promise<Discussion | null> {
    try {
      const result = await query(
        `SELECT * FROM community.discussions WHERE id = $1`,
        [id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapDiscussionRowToDiscussion(result.rows[0]);
    } catch (error: any) {
      logger.error('Get discussion by ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch discussion',
      };
    }
  }

  /**
   * Get discussions by user ID
   */
  async getByUserId(userId: string): Promise<Discussion[]> {
    try {
      const result = await query(
        `SELECT * FROM community.discussions 
        WHERE user_id = $1 AND status = 'active'
        ORDER BY created_at DESC`,
        [userId]
      );

      return result.rows.map((row) => mapDiscussionRowToDiscussion(row));
    } catch (error: any) {
      logger.error('Get discussions by user ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch user discussions',
      };
    }
  }

  /**
   * Create discussion
   */
  async create(data: CreateDiscussionData): Promise<Discussion> {
    try {
      const row = mapCreateDiscussionDataToRow(data);
      
      const result = await query(
        `INSERT INTO community.discussions (
          problem_id, user_id, discussion_title, discussion_content,
          discussion_type, is_pinned, is_best_answer
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *`,
        [
          row.problem_id,
          row.user_id,
          row.discussion_title,
          row.discussion_content,
          row.discussion_type,
          row.is_pinned,
          row.is_best_answer,
        ]
      );

      return mapDiscussionRowToDiscussion(result.rows[0]);
    } catch (error: any) {
      logger.error('Create discussion error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create discussion',
      };
    }
  }

  /**
   * Update discussion
   */
  async update(id: string, data: UpdateDiscussionData): Promise<Discussion> {
    try {
      const updateRow = mapUpdateDiscussionDataToRow(data);
      const setClause: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      Object.entries(updateRow).forEach(([key, value]) => {
        setClause.push(`${key} = $${paramIndex}`);
        values.push(value);
        paramIndex++;
      });

      if (setClause.length === 0) {
        return await this.getById(id) as Discussion;
      }

      setClause.push(`updated_at = CURRENT_TIMESTAMP`);
      values.push(id);

      const result = await query(
        `UPDATE community.discussions
        SET ${setClause.join(', ')}
        WHERE id = $${paramIndex}
        RETURNING *`,
        values
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Discussion not found',
        };
      }

      return mapDiscussionRowToDiscussion(result.rows[0]);
    } catch (error: any) {
      logger.error('Update discussion error:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to update discussion',
      };
    }
  }

  /**
   * Soft delete discussion
   */
  async softDelete(id: string): Promise<void> {
    try {
      const result = await query(
        `UPDATE community.discussions
        SET status = 'deleted', updated_at = CURRENT_TIMESTAMP
        WHERE id = $1`,
        [id]
      );

      if (result.rowCount === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Discussion not found',
        };
      }
    } catch (error: any) {
      logger.error('Soft delete discussion error:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to delete discussion',
      };
    }
  }

  /**
   * Increment replies count
   */
  async incrementRepliesCount(id: string): Promise<void> {
    try {
      await query(
        `UPDATE community.discussions
        SET replies_count = replies_count + 1, updated_at = CURRENT_TIMESTAMP
        WHERE id = $1`,
        [id]
      );
    } catch (error: any) {
      logger.error('Increment replies count error:', error);
    }
  }

  /**
   * Decrement replies count
   */
  async decrementRepliesCount(id: string): Promise<void> {
    try {
      await query(
        `UPDATE community.discussions
        SET replies_count = GREATEST(replies_count - 1, 0), updated_at = CURRENT_TIMESTAMP
        WHERE id = $1`,
        [id]
      );
    } catch (error: any) {
      logger.error('Decrement replies count error:', error);
    }
  }

  /**
   * Increment views count
   */
  async incrementViewsCount(id: string): Promise<void> {
    try {
      await query(
        `UPDATE community.discussions
        SET views_count = views_count + 1
        WHERE id = $1`,
        [id]
      );
    } catch (error: any) {
      logger.error('Increment views count error:', error);
    }
  }
}

export const discussionRepository = new DiscussionRepository();



