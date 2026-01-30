/**
 * User Gamification Repository - Data Access Layer
 * 
 * Handles data access for users.user_gamification table
 */

import { query } from '@/config/database';
import {
  UserGamification,
  CreateGamificationData,
  UpdateGamificationData,
} from '@/types/gamification';
import {
  mapUserGamificationRowToUserGamification,
  mapCreateGamificationDataToRow,
  mapUpdateGamificationDataToRow,
} from '@/models/Gamification';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class UserGamificationRepository {
  /**
   * Get gamification data by user ID
   */
  async getByUserId(userId: string): Promise<UserGamification | null> {
    try {
      const result = await query(
        `SELECT * FROM users.user_gamification WHERE user_id = $1`,
        [userId]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapUserGamificationRowToUserGamification(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Get gamification by user ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch gamification data',
      };
    }
  }

  /**
   * Create or update gamification data
   */
  async createOrUpdate(userId: string, data: CreateGamificationData | UpdateGamificationData): Promise<UserGamification> {
    try {
      const existing = await this.getByUserId(userId);

      if (existing) {
        // Update existing
        const updateRow = mapUpdateGamificationDataToRow(data as UpdateGamificationData);
        const setClause: string[] = [];
        const values: any[] = [];
        let paramIndex = 1;

        Object.entries(updateRow).forEach(([key, value]) => {
          if (value !== undefined) {
            setClause.push(`${key} = $${paramIndex}`);
            values.push(value);
            paramIndex++;
          }
        });

        if (setClause.length === 0) {
          return existing;
        }

        setClause.push(`updated_at = CURRENT_TIMESTAMP`);
        values.push(userId);

        const result = await query(
          `UPDATE users.user_gamification
          SET ${setClause.join(', ')}
          WHERE user_id = $${paramIndex}
          RETURNING *`,
          values
        );

        return mapUserGamificationRowToUserGamification(result.rows[0] as any);
      } else {
        // Create new
        const createRow = mapCreateGamificationDataToRow({ ...data, userId } as CreateGamificationData);
        const columns = Object.keys(createRow);
        const placeholders = columns.map((_, index) => `$${index + 1}`);
        const values = Object.values(createRow);

        const result = await query(
          `INSERT INTO users.user_gamification (${columns.join(', ')})
          VALUES (${placeholders.join(', ')})
          RETURNING *`,
          values
        );

        return mapUserGamificationRowToUserGamification(result.rows[0] as any);
      }
    } catch (error: any) {
      logger.error('Create or update gamification error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create or update gamification data',
      };
    }
  }

  /**
   * Add points to user
   */
  async addPoints(userId: string, points: number): Promise<UserGamification> {
    try {
      const result = await query(
        `UPDATE users.user_gamification
        SET total_points = total_points + $1,
            experience_points = experience_points + $1,
            updated_at = CURRENT_TIMESTAMP
        WHERE user_id = $2
        RETURNING *`,
        [points, userId]
      );

      if (result.rows.length === 0) {
        // Create if doesn't exist
        return await this.createOrUpdate(userId, {
          totalPoints: points,
          experiencePoints: points,
        });
      }

      return mapUserGamificationRowToUserGamification(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Add points error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to add points',
      };
    }
  }

  /**
   * Update streak
   */
  async updateStreak(userId: string): Promise<UserGamification> {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const existing = await this.getByUserId(userId);
      if (!existing) {
        // Create new with streak 1
        return await this.createOrUpdate(userId, {
          currentStreak: 1,
          longestStreak: 1,
          lastPracticeDate: today,
        });
      }

      const lastPractice = existing.lastPracticeDate
        ? new Date(existing.lastPracticeDate)
        : null;
      const lastPracticeDate = lastPractice ? new Date(lastPractice.getFullYear(), lastPractice.getMonth(), lastPractice.getDate()) : null;
      const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());

      let newStreak = existing.currentStreak;
      let newLongestStreak = existing.longestStreak;

      if (!lastPracticeDate || lastPracticeDate.getTime() < todayDate.getTime()) {
        // Check if last practice was yesterday (consecutive day)
        if (lastPracticeDate) {
          const yesterday = new Date(todayDate);
          yesterday.setDate(yesterday.getDate() - 1);
          
          if (lastPracticeDate.getTime() === yesterday.getTime()) {
            // Consecutive day - increment streak
            newStreak = existing.currentStreak + 1;
          } else {
            // Not consecutive - reset streak
            newStreak = 1;
          }
        } else {
          // First practice
          newStreak = 1;
        }

        // Update longest streak if needed
        if (newStreak > existing.longestStreak) {
          newLongestStreak = newStreak;
        }

        const result = await query(
          `UPDATE users.user_gamification
          SET current_streak = $1,
              longest_streak = $2,
              last_practice_date = $3,
              updated_at = CURRENT_TIMESTAMP
          WHERE user_id = $4
          RETURNING *`,
          [newStreak, newLongestStreak, today, userId]
        );

        return mapUserGamificationRowToUserGamification(result.rows[0] as any);
      }

      return existing;
    } catch (error: any) {
      logger.error('Update streak error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update streak',
      };
    }
  }

  /**
   * Update level
   */
  async updateLevel(userId: string, level: number, levelName: string, experiencePointsToNextLevel: number): Promise<UserGamification> {
    try {
      const result = await query(
        `UPDATE users.user_gamification
        SET current_level = $1,
            level_name = $2,
            experience_points_to_next_level = $3,
            updated_at = CURRENT_TIMESTAMP
        WHERE user_id = $4
        RETURNING *`,
        [level, levelName, experiencePointsToNextLevel, userId]
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Gamification data not found',
        };
      }

      return mapUserGamificationRowToUserGamification(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Update level error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update level',
      };
    }
  }
}

export const userGamificationRepository = new UserGamificationRepository();



