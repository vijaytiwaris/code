/**
 * User Badge Repository - Data Access Layer
 * 
 * Handles data access for users.user_badges table
 */

import { query } from '@/config/database';
import { UserBadge } from '@/types/gamification';
import { mapUserBadgeRowToUserBadge } from '@/models/Gamification';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class UserBadgeRepository {
  /**
   * Get badges by user ID
   */
  async getByUserId(userId: string): Promise<UserBadge[]> {
    try {
      const result = await query(
        `SELECT * FROM users.user_badges 
        WHERE user_id = $1 
        ORDER BY earned_at DESC`,
        [userId]
      );

      return result.rows.map((row) => mapUserBadgeRowToUserBadge(row as any));
    } catch (error: any) {
      logger.error('Get badges by user ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch badges',
      };
    }
  }

  /**
   * Get badge by ID
   */
  async getById(id: string): Promise<UserBadge | null> {
    try {
      const result = await query(
        `SELECT * FROM users.user_badges WHERE id = $1`,
        [id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapUserBadgeRowToUserBadge(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Get badge by ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch badge',
      };
    }
  }

  /**
   * Check if user already has this badge
   */
  async hasBadge(userId: string, badgeType: string, badgeName: string): Promise<boolean> {
    try {
      const result = await query(
        `SELECT COUNT(*) as count FROM users.user_badges 
        WHERE user_id = $1 AND badge_type = $2 AND badge_name = $3`,
        [userId, badgeType, badgeName]
      );

      return parseInt(result.rows[0].count) > 0;
    } catch (error: any) {
      logger.error('Check badge error:', error);
      return false;
    }
  }

  /**
   * Award badge to user
   */
  async awardBadge(
    userId: string,
    badgeType: string,
    badgeName: string,
    badgeDescription?: string | null,
    badgeIconUrl?: string | null
  ): Promise<UserBadge> {
    try {
      // Check if user already has this badge
      const hasBadge = await this.hasBadge(userId, badgeType, badgeName);
      if (hasBadge) {
        // Return existing badge
        const result = await query(
          `SELECT * FROM users.user_badges 
          WHERE user_id = $1 AND badge_type = $2 AND badge_name = $3
          ORDER BY earned_at DESC
          LIMIT 1`,
          [userId, badgeType, badgeName]
        );
        return mapUserBadgeRowToUserBadge(result.rows[0] as any);
      }

      const result = await query(
        `INSERT INTO users.user_badges 
        (user_id, badge_name, badge_type, badge_description, badge_icon_url, earned_at)
        VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP)
        RETURNING *`,
        [userId, badgeName, badgeType, badgeDescription || null, badgeIconUrl || null]
      );

      return mapUserBadgeRowToUserBadge(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Award badge error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to award badge',
      };
    }
  }
}

export const userBadgeRepository = new UserBadgeRepository();



