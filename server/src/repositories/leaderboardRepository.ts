/**
 * Leaderboard Repository - Data Access Layer
 * 
 * Handles data access for all leaderboard tables:
 * - global_leaderboard
 * - weekly_leaderboard
 * - monthly_leaderboard
 * - topic_wise_leaderboard
 * - language_wise_leaderboard
 * - country_leaderboard
 */

import { query } from '@/config/database';
import {
  GlobalLeaderboard,
  WeeklyLeaderboard,
  MonthlyLeaderboard,
  TopicWiseLeaderboard,
  LanguageWiseLeaderboard,
  CountryLeaderboard,
} from '@/types/ratings';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import {
  mapGlobalLeaderboardRowToGlobalLeaderboard,
  mapWeeklyLeaderboardRowToWeeklyLeaderboard,
  mapMonthlyLeaderboardRowToMonthlyLeaderboard,
  mapTopicWiseLeaderboardRowToTopicWiseLeaderboard,
  mapLanguageWiseLeaderboardRowToLanguageWiseLeaderboard,
  mapCountryLeaderboardRowToCountryLeaderboard,
} from '@/models/Rating';

class LeaderboardRepository {
  /**
   * Get global leaderboard
   */
  async getGlobalLeaderboard(limit?: number, offset?: number): Promise<GlobalLeaderboard[]> {
    try {
      let sql = `SELECT * FROM ratings.global_leaderboard ORDER BY rank ASC`;
      const params: any[] = [];

      if (limit) {
        sql += ` LIMIT $${params.length + 1}`;
        params.push(limit);
      }
      if (offset) {
        sql += ` OFFSET $${params.length + 1}`;
        params.push(offset);
      }

      const result = await query(sql, params);
      return result.rows.map((row) => mapGlobalLeaderboardRowToGlobalLeaderboard(row));
    } catch (error: any) {
      logger.error('Global leaderboard get error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get global leaderboard',
      };
    }
  }

  /**
   * Get weekly leaderboard
   */
  async getWeeklyLeaderboard(weekStartDate: Date, limit?: number): Promise<WeeklyLeaderboard[]> {
    try {
      let sql = `SELECT * FROM ratings.weekly_leaderboard 
        WHERE week_start_date = $1 
        ORDER BY rank ASC`;
      const params: any[] = [weekStartDate];

      if (limit) {
        sql += ` LIMIT $${params.length + 1}`;
        params.push(limit);
      }

      const result = await query(sql, params);
      return result.rows.map((row) => mapWeeklyLeaderboardRowToWeeklyLeaderboard(row));
    } catch (error: any) {
      logger.error('Weekly leaderboard get error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get weekly leaderboard',
      };
    }
  }

  /**
   * Get monthly leaderboard
   */
  async getMonthlyLeaderboard(month: number, year: number, limit?: number): Promise<MonthlyLeaderboard[]> {
    try {
      let sql = `SELECT * FROM ratings.monthly_leaderboard 
        WHERE year = $1 AND month = $2 
        ORDER BY rank ASC`;
      const params: any[] = [year, month];

      if (limit) {
        sql += ` LIMIT $${params.length + 1}`;
        params.push(limit);
      }

      const result = await query(sql, params);
      return result.rows.map((row) => mapMonthlyLeaderboardRowToMonthlyLeaderboard(row));
    } catch (error: any) {
      logger.error('Monthly leaderboard get error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get monthly leaderboard',
      };
    }
  }

  /**
   * Get topic-wise leaderboard
   */
  async getTopicWiseLeaderboard(categoryId: string, limit?: number): Promise<TopicWiseLeaderboard[]> {
    try {
      let sql = `SELECT * FROM ratings.topic_wise_leaderboard 
        WHERE category_id = $1 
        ORDER BY rank ASC`;
      const params: any[] = [categoryId];

      if (limit) {
        sql += ` LIMIT $${params.length + 1}`;
        params.push(limit);
      }

      const result = await query(sql, params);
      return result.rows.map((row) => mapTopicWiseLeaderboardRowToTopicWiseLeaderboard(row));
    } catch (error: any) {
      logger.error('Topic-wise leaderboard get error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get topic-wise leaderboard',
      };
    }
  }

  /**
   * Get language-wise leaderboard
   */
  async getLanguageWiseLeaderboard(language: string, limit?: number): Promise<LanguageWiseLeaderboard[]> {
    try {
      let sql = `SELECT * FROM ratings.language_wise_leaderboard 
        WHERE language = $1 
        ORDER BY rank ASC`;
      const params: any[] = [language];

      if (limit) {
        sql += ` LIMIT $${params.length + 1}`;
        params.push(limit);
      }

      const result = await query(sql, params);
      return result.rows.map((row) => mapLanguageWiseLeaderboardRowToLanguageWiseLeaderboard(row));
    } catch (error: any) {
      logger.error('Language-wise leaderboard get error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get language-wise leaderboard',
      };
    }
  }

  /**
   * Get country leaderboard
   */
  async getCountryLeaderboard(country: string, limit?: number): Promise<CountryLeaderboard[]> {
    try {
      let sql = `SELECT * FROM ratings.country_leaderboard 
        WHERE country = $1 
        ORDER BY rank ASC`;
      const params: any[] = [country];

      if (limit) {
        sql += ` LIMIT $${params.length + 1}`;
        params.push(limit);
      }

      const result = await query(sql, params);
      return result.rows.map((row) => mapCountryLeaderboardRowToCountryLeaderboard(row));
    } catch (error: any) {
      logger.error('Country leaderboard get error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get country leaderboard',
      };
    }
  }

  /**
   * Get user rank in leaderboard
   */
  async getUserRank(userId: string, leaderboardType: string): Promise<number> {
    try {
      let sql = '';
      const params: any[] = [userId];

      switch (leaderboardType) {
        case 'global':
          sql = `SELECT rank FROM ratings.global_leaderboard WHERE user_id = $1`;
          break;
        case 'weekly':
          sql = `SELECT rank FROM ratings.weekly_leaderboard 
            WHERE user_id = $1 
            ORDER BY week_start_date DESC LIMIT 1`;
          break;
        case 'monthly':
          sql = `SELECT rank FROM ratings.monthly_leaderboard 
            WHERE user_id = $1 
            ORDER BY year DESC, month DESC LIMIT 1`;
          break;
        default:
          throw {
            statusCode: HttpStatus.BAD_REQUEST,
            message: 'Invalid leaderboard type',
          };
      }

      const result = await query(sql, params);
      if (result.rows.length === 0) {
        return 0; // User not found in leaderboard
      }
      return result.rows[0].rank;
    } catch (error: any) {
      logger.error('Get user rank error:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to get user rank',
      };
    }
  }
}

export const leaderboardRepository = new LeaderboardRepository();



