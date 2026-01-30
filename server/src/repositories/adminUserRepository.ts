/**
 * Admin User Repository - Data Access Layer
 * 
 * Handles data access for admin.admin_users table
 */

import { query } from '@/config/database';
import { AdminUser, CreateAdminUserData } from '@/types/admin';
import {
  mapAdminUserRowToAdminUser,
  mapCreateAdminUserDataToRow,
} from '@/models/Admin';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class AdminUserRepository {
  /**
   * Get all admin users
   */
  async getAll(): Promise<AdminUser[]> {
    try {
      const result = await query(
        `SELECT * FROM admin.admin_users 
        ORDER BY created_at DESC`,
        []
      );

      return result.rows.map((row) => mapAdminUserRowToAdminUser(row as any));
    } catch (error: any) {
      logger.error('Get all admin users error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch admin users',
      };
    }
  }

  /**
   * Get admin user by ID
   */
  async getById(id: string): Promise<AdminUser | null> {
    try {
      const result = await query(
        `SELECT * FROM admin.admin_users WHERE id = $1`,
        [id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapAdminUserRowToAdminUser(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Get admin user by ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch admin user',
      };
    }
  }

  /**
   * Get admin user by user ID
   */
  async getByUserId(userId: string): Promise<AdminUser | null> {
    try {
      const result = await query(
        `SELECT * FROM admin.admin_users WHERE user_id = $1`,
        [userId]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapAdminUserRowToAdminUser(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Get admin user by user ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch admin user',
      };
    }
  }

  /**
   * Create admin user
   */
  async create(data: CreateAdminUserData, createdBy: string | null): Promise<AdminUser> {
    try {
      const createRow = mapCreateAdminUserDataToRow(data, createdBy);
      const columns = Object.keys(createRow);
      const placeholders = columns.map((_, index) => `$${index + 1}`);
      const values = Object.values(createRow);

      const result = await query(
        `INSERT INTO admin.admin_users (${columns.join(', ')})
        VALUES (${placeholders.join(', ')})
        RETURNING *`,
        values
      );

      return mapAdminUserRowToAdminUser(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Create admin user error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create admin user',
      };
    }
  }

  /**
   * Update admin role
   */
  async updateRole(id: string, role: string): Promise<AdminUser> {
    try {
      const result = await query(
        `UPDATE admin.admin_users
        SET admin_role = $1,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING *`,
        [role, id]
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Admin user not found',
        };
      }

      return mapAdminUserRowToAdminUser(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Update admin role error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update admin role',
      };
    }
  }

  /**
   * Update last login
   */
  async updateLastLogin(id: string): Promise<void> {
    try {
      await query(
        `UPDATE admin.admin_users
        SET last_login_at = CURRENT_TIMESTAMP
        WHERE id = $1`,
        [id]
      );
    } catch (error: any) {
      logger.error('Update last login error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update last login',
      };
    }
  }

  /**
   * Deactivate admin user
   */
  async deactivate(id: string): Promise<void> {
    try {
      await query(
        `UPDATE admin.admin_users
        SET is_active = false,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1`,
        [id]
      );
    } catch (error: any) {
      logger.error('Deactivate admin user error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to deactivate admin user',
      };
    }
  }
}

export const adminUserRepository = new AdminUserRepository();



