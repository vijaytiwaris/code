/**
 * User Repository - Data Access Layer
 * 
 * Architecture: PostgreSQL + Raw Queries + Model Layer
 * 
 * This layer:
 * - Executes raw SQL queries directly (full control, performance)
 * - Uses Model layer for transformations (snake_case ↔ camelCase)
 * - Handles database-specific errors and logging
 * 
 * Flow: Service → Repository (Raw SQL) → Model (Transform) → Service
 */

import { query, pool } from '@/config/database';
import { CreateUserData, UpdateUserData, User } from '@/types/user';
import { QueryOptions } from '@/types/database';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { mapRowToUser, mapRowsToUsers, sanitizeUser } from '@/models/User';

class UserRepository {
  /**
   * Create a new user
   */
  async create(data: CreateUserData): Promise<User> {
    try {
      const preferences = JSON.stringify({
        theme: 'light',
        language: 'en',
        timezone: 'UTC',
        notifications: {
          email: true,
          push: true,
          sms: false,
          marketing: false,
        },
      });

      const result = await query(
        `INSERT INTO users (email, first_name, last_name, password, role, preferences)
         VALUES ($1, $2, $3, $4, $5, $6::jsonb)
         RETURNING *`,
        [
          data.email.toLowerCase(),
          data.firstName,
          data.lastName,
          data.password,
          data.role || 'user',
          preferences,
        ]
      );

      const user = mapRowToUser(result.rows[0]);
      return sanitizeUser(user);
    } catch (error: any) {
      logger.error('User creation error:', error);
      if (error.code === '23505') {
        // Unique violation
        throw {
          statusCode: HttpStatus.CONFLICT,
          message: 'Email already exists',
        };
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create user',
      };
    }
  }

  /**
   * Find user by ID
   */
  async findById(id: string): Promise<User> {
    try {
      const result = await query(
        `SELECT * FROM users WHERE id = $1`,
        [id]
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'User not found',
        };
      }

      const user = mapRowToUser(result.rows[0]);
      return sanitizeUser(user);
    } catch (error: any) {
      logger.error('User find by ID error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to find user',
      };
    }
  }

  /**
   * Find user by email
   */
  async findByEmail(email: string): Promise<User> {
    try {
      const result = await query(
        `SELECT * FROM users WHERE email = $1`,
        [email.toLowerCase()]
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'User not found',
        };
      }

      const user = mapRowToUser(result.rows[0]);
      return sanitizeUser(user);
    } catch (error: any) {
      logger.error('User find by email error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to find user',
      };
    }
  }

  /**
   * Find user by email with password (for authentication)
   */
  async findByEmailWithPassword(email: string): Promise<any> {
    try {
      const result = await query(
        `SELECT * FROM users WHERE email = $1`,
        [email.toLowerCase()]
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'User not found',
        };
      }

      return result.rows[0]; // Return raw row with password
    } catch (error: any) {
      logger.error('User find by email with password error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to find user',
      };
    }
  }

  /**
   * Update user by ID
   */
  async updateById(id: string, data: UpdateUserData): Promise<User> {
    try {
      const updates: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (data.firstName !== undefined) {
        updates.push(`first_name = $${paramIndex++}`);
        values.push(data.firstName);
      }
      if (data.lastName !== undefined) {
        updates.push(`last_name = $${paramIndex++}`);
        values.push(data.lastName);
      }
      if (data.email !== undefined) {
        updates.push(`email = $${paramIndex++}`);
        values.push(data.email.toLowerCase());
      }
      if (data.role !== undefined) {
        updates.push(`role = $${paramIndex++}`);
        values.push(data.role);
      }
      if (data.isActive !== undefined) {
        updates.push(`is_active = $${paramIndex++}`);
        values.push(data.isActive);
      }

      if (updates.length === 0) {
        return await this.findById(id);
      }

      values.push(id);
      const result = await query(
        `UPDATE users SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
        values
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'User not found',
        };
      }

      const user = mapRowToUser(result.rows[0]);
      return sanitizeUser(user);
    } catch (error: any) {
      logger.error('User update error:', error);
      if (error.statusCode) throw error;
      if (error.code === '23505') {
        // Unique violation
        throw {
          statusCode: HttpStatus.CONFLICT,
          message: 'Email already exists',
        };
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update user',
      };
    }
  }

  /**
   * Delete user by ID
   */
  async deleteById(id: string): Promise<void> {
    try {
      const result = await query(
        `DELETE FROM users WHERE id = $1`,
        [id]
      );

      if (result.rowCount === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'User not found',
        };
      }
    } catch (error: any) {
      logger.error('User delete error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to delete user',
      };
    }
  }

  /**
   * Find users with pagination and filters
   */
  async findMany(options: QueryOptions & { search?: string; role?: string }): Promise<any> {
    try {
      const {
        page = 1,
        limit = 10,
        sort = { created_at: 'DESC' },
        search,
        role,
      } = options;

      const offset = (page - 1) * limit;
      const conditions: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      // Add search filter
      if (search) {
        conditions.push(
          `(first_name ILIKE $${paramIndex} OR last_name ILIKE $${paramIndex} OR email ILIKE $${paramIndex})`
        );
        values.push(`%${search}%`);
        paramIndex++;
      }

      // Add role filter
      if (role) {
        conditions.push(`role = $${paramIndex++}`);
        values.push(role);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      // Build sort clause
      const sortEntries = Object.entries(sort);
      const orderByClause =
        sortEntries.length > 0
          ? `ORDER BY ${sortEntries.map(([col, dir]) => `${col} ${dir}`).join(', ')}`
          : 'ORDER BY created_at DESC';

      // Get total count
      const countResult = await query(
        `SELECT COUNT(*) as total FROM users ${whereClause}`,
        values
      );
      const total = parseInt(countResult.rows[0].total, 10);

      // Get users
      values.push(limit, offset);
      const usersResult = await query(
        `SELECT * FROM users ${whereClause} ${orderByClause} LIMIT $${paramIndex++} OFFSET $${paramIndex++}`,
        values
      );

      // Transform raw database rows to User objects using Model layer
      const users = mapRowsToUsers(usersResult.rows).map(sanitizeUser);

      return {
        users,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error: any) {
      logger.error('User find many error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch users',
      };
    }
  }

  /**
   * Check if email exists
   */
  async emailExists(email: string, excludeId?: string): Promise<boolean> {
    try {
      let queryText = `SELECT COUNT(*) as count FROM users WHERE email = $1`;
      const values: any[] = [email.toLowerCase()];

      if (excludeId) {
        queryText += ` AND id != $2`;
        values.push(excludeId);
      }

      const result = await query(queryText, values);
      return parseInt(result.rows[0].count, 10) > 0;
    } catch (error: any) {
      logger.error('Email exists check error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to check email',
      };
    }
  }

  /**
   * Update last login
   */
  async updateLastLogin(id: string): Promise<void> {
    try {
      await query(`UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = $1`, [id]);
    } catch (error: any) {
      logger.error('Update last login error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update last login',
      };
    }
  }

  /**
   * Get user statistics
   */
  async getStatistics(): Promise<any> {
    try {
      const [totalResult, activeResult, newThisMonthResult] = await Promise.all([
        query(`SELECT COUNT(*) as count FROM users`),
        query(`SELECT COUNT(*) as count FROM users WHERE is_active = true`),
        query(
          `SELECT COUNT(*) as count FROM users WHERE created_at >= DATE_TRUNC('month', CURRENT_DATE)`
        ),
      ]);

      const totalUsers = parseInt(totalResult.rows[0].count, 10);
      const activeUsers = parseInt(activeResult.rows[0].count, 10);
      const newUsersThisMonth = parseInt(newThisMonthResult.rows[0].count, 10);

      return {
        totalUsers,
        activeUsers,
        inactiveUsers: totalUsers - activeUsers,
        newUsersThisMonth,
      };
    } catch (error: any) {
      logger.error('Get user statistics error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get statistics',
      };
    }
  }
}

export const userRepository = new UserRepository();
