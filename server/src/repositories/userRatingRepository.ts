/**
 * User Rating Repository - Data Access Layer
 * 
 * Handles data access for ratings.user_ratings table
 */

import { query } from '@/config/database';
import { UserRating, CreateUserRatingData, UpdateUserRatingData } from '@/types/ratings';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import {
  mapUserRatingRowToUserRating,
  mapCreateUserRatingDataToRow,
  mapUpdateUserRatingDataToRow,
} from '@/models/Rating';

class UserRatingRepository {
  /**
   * Get user rating by user ID
   */
  async getByUserId(userId: string): Promise<UserRating | null> {
    try {
      const result = await query(
        `SELECT * FROM ratings.user_ratings WHERE user_id = $1`,
        [userId]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapUserRatingRowToUserRating(result.rows[0]);
    } catch (error: any) {
      logger.error('User rating get by user ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get user rating',
      };
    }
  }

  /**
   * Create or update user rating
   */
  async createOrUpdate(data: CreateUserRatingData): Promise<UserRating> {
    try {
      const row = mapCreateUserRatingDataToRow(data);
      
      const result = await query(
        `INSERT INTO ratings.user_ratings (
          user_id, current_rating, peak_rating, rating_category, division,
          contests_participated, contests_won, best_rank, average_rank,
          rating_change, last_rating_update
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        ON CONFLICT (user_id) 
        DO UPDATE SET
          current_rating = EXCLUDED.current_rating,
          peak_rating = EXCLUDED.peak_rating,
          rating_category = EXCLUDED.rating_category,
          division = EXCLUDED.division,
          contests_participated = EXCLUDED.contests_participated,
          contests_won = EXCLUDED.contests_won,
          best_rank = EXCLUDED.best_rank,
          average_rank = EXCLUDED.average_rank,
          rating_change = EXCLUDED.rating_change,
          last_rating_update = EXCLUDED.last_rating_update,
          updated_at = CURRENT_TIMESTAMP
        RETURNING *`,
        [
          row.user_id,
          row.current_rating,
          row.peak_rating,
          row.rating_category,
          row.division,
          row.contests_participated,
          row.contests_won,
          row.best_rank,
          row.average_rank,
          row.rating_change,
          row.last_rating_update,
        ]
      );

      return mapUserRatingRowToUserRating(result.rows[0]);
    } catch (error: any) {
      logger.error('User rating create or update error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create or update user rating',
      };
    }
  }

  /**
   * Update user rating
   */
  async updateRating(userId: string, newRating: number): Promise<UserRating> {
    try {
      // Get current rating first
      const current = await this.getByUserId(userId);
      if (!current) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'User rating not found',
        };
      }

      const ratingChange = newRating - current.currentRating;
      const newPeakRating = Math.max(current.peakRating, newRating);

      const result = await query(
        `UPDATE ratings.user_ratings
        SET 
          current_rating = $1,
          peak_rating = $2,
          rating_change = $3,
          last_rating_update = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
        WHERE user_id = $4
        RETURNING *`,
        [newRating, newPeakRating, ratingChange, userId]
      );

      return mapUserRatingRowToUserRating(result.rows[0]);
    } catch (error: any) {
      logger.error('User rating update error:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to update user rating',
      };
    }
  }

  /**
   * Update user rating with full data
   */
  async update(userId: string, data: UpdateUserRatingData): Promise<UserRating> {
    try {
      const updateRow = mapUpdateUserRatingDataToRow(data);
      const setClause: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      Object.entries(updateRow).forEach(([key, value]) => {
        setClause.push(`${key} = $${paramIndex}`);
        values.push(value);
        paramIndex++;
      });

      if (setClause.length === 0) {
        return await this.getByUserId(userId) as UserRating;
      }

      setClause.push(`updated_at = CURRENT_TIMESTAMP`);
      values.push(userId);

      const result = await query(
        `UPDATE ratings.user_ratings
        SET ${setClause.join(', ')}
        WHERE user_id = $${paramIndex}
        RETURNING *`,
        values
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'User rating not found',
        };
      }

      return mapUserRatingRowToUserRating(result.rows[0]);
    } catch (error: any) {
      logger.error('User rating update error:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to update user rating',
      };
    }
  }
}

export const userRatingRepository = new UserRatingRepository();



