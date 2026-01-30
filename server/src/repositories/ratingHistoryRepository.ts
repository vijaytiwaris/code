/**
 * Rating History Repository - Data Access Layer
 * 
 * Handles data access for ratings.rating_history table
 */

import { query } from '@/config/database';
import { RatingHistory, CreateRatingHistoryData } from '@/types/ratings';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import {
  mapRatingHistoryRowToRatingHistory,
  mapCreateRatingHistoryDataToRow,
} from '@/models/Rating';

class RatingHistoryRepository {
  /**
   * Get rating history by user ID
   */
  async getByUserId(userId: string): Promise<RatingHistory[]> {
    try {
      const result = await query(
        `SELECT * FROM ratings.rating_history 
        WHERE user_id = $1 
        ORDER BY created_at DESC`,
        [userId]
      );

      return result.rows.map((row) => mapRatingHistoryRowToRatingHistory(row));
    } catch (error: any) {
      logger.error('Rating history get by user ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get rating history',
      };
    }
  }

  /**
   * Get rating history by contest ID
   */
  async getByContestId(contestId: string): Promise<RatingHistory[]> {
    try {
      const result = await query(
        `SELECT * FROM ratings.rating_history 
        WHERE contest_id = $1 
        ORDER BY created_at DESC`,
        [contestId]
      );

      return result.rows.map((row) => mapRatingHistoryRowToRatingHistory(row));
    } catch (error: any) {
      logger.error('Rating history get by contest ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get rating history by contest',
      };
    }
  }

  /**
   * Create rating history entry
   */
  async create(data: CreateRatingHistoryData): Promise<RatingHistory> {
    try {
      const row = mapCreateRatingHistoryDataToRow(data);
      
      const result = await query(
        `INSERT INTO ratings.rating_history (
          user_id, contest_id, old_rating, new_rating, rating_change,
          rating_category, change_reason, division_before, division_after,
          rank_before, rank_after
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING *`,
        [
          row.user_id,
          row.contest_id,
          row.old_rating,
          row.new_rating,
          row.rating_change,
          row.rating_category,
          row.change_reason,
          row.division_before,
          row.division_after,
          row.rank_before,
          row.rank_after,
        ]
      );

      return mapRatingHistoryRowToRatingHistory(result.rows[0]);
    } catch (error: any) {
      logger.error('Rating history creation error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create rating history',
      };
    }
  }
}

export const ratingHistoryRepository = new RatingHistoryRepository();



