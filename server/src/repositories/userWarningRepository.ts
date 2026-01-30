/**
 * User Warning Repository - Data Access Layer
 * 
 * Handles data access for admin.user_warnings table
 */

import { query } from '@/config/database';
import { UserWarning, CreateWarningData } from '@/types/admin';
import {
  mapUserWarningRowToUserWarning,
  mapCreateWarningDataToRow,
} from '@/models/Admin';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class UserWarningRepository {
  /**
   * Get warnings by user ID
   */
  async getByUserId(userId: string): Promise<UserWarning[]> {
    try {
      const result = await query(
        `SELECT * FROM admin.user_warnings 
        WHERE user_id = $1 
        ORDER BY created_at DESC`,
        [userId]
      );

      return result.rows.map((row) => mapUserWarningRowToUserWarning(row as any));
    } catch (error: any) {
      logger.error('Get warnings by user ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch warnings',
      };
    }
  }

  /**
   * Get active warnings by user ID
   */
  async getActiveByUserId(userId: string): Promise<UserWarning[]> {
    try {
      const result = await query(
        `SELECT * FROM admin.user_warnings 
        WHERE user_id = $1 
        AND is_active = true
        AND (expires_at IS NULL OR expires_at > CURRENT_TIMESTAMP)
        ORDER BY created_at DESC`,
        [userId]
      );

      return result.rows.map((row) => mapUserWarningRowToUserWarning(row as any));
    } catch (error: any) {
      logger.error('Get active warnings by user ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch active warnings',
      };
    }
  }

  /**
   * Get warning by ID
   */
  async getById(id: string): Promise<UserWarning | null> {
    try {
      const result = await query(
        `SELECT * FROM admin.user_warnings WHERE id = $1`,
        [id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapUserWarningRowToUserWarning(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Get warning by ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch warning',
      };
    }
  }

  /**
   * Create warning
   */
  async create(data: CreateWarningData, issuedBy: string): Promise<UserWarning> {
    try {
      const createRow = mapCreateWarningDataToRow(data);
      const columns = [...Object.keys(createRow), 'issued_by'];
      const placeholders = columns.map((_, index) => `$${index + 1}`);
      const values = [...Object.values(createRow), issuedBy];

      const result = await query(
        `INSERT INTO admin.user_warnings (${columns.join(', ')})
        VALUES (${placeholders.join(', ')})
        RETURNING *`,
        values
      );

      return mapUserWarningRowToUserWarning(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Create warning error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create warning',
      };
    }
  }

  /**
   * Deactivate warning
   */
  async deactivate(id: string): Promise<void> {
    try {
      await query(
        `UPDATE admin.user_warnings
        SET is_active = false,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1`,
        [id]
      );
    } catch (error: any) {
      logger.error('Deactivate warning error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to deactivate warning',
      };
    }
  }
}

export const userWarningRepository = new UserWarningRepository();



