/**
 * API Key Repository - Data Access Layer
 * 
 * Handles data access for system.api_keys table
 */

import { query } from '@/config/database';
import { ApiKey, CreateApiKeyData } from '@/types/system';
import { mapApiKeyRowToApiKey, mapCreateApiKeyDataToRow } from '@/models/System';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';

class ApiKeyRepository {
  /**
   * Generate API key
   */
  private generateApiKey(): string {
    return `lct_${crypto.randomBytes(32).toString('hex')}`;
  }

  /**
   * Hash API key
   */
  private async hashApiKey(apiKey: string): Promise<string> {
    return bcrypt.hash(apiKey, 10);
  }

  /**
   * Get API keys by user ID
   */
  async getByUserId(userId: string): Promise<ApiKey[]> {
    try {
      const result = await query(
        `SELECT id, user_id, api_key_hash, key_name, permissions, rate_limit_per_hour, 
         is_active, last_used_at, expires_at, created_at, updated_at
         FROM system.api_keys 
         WHERE user_id = $1 
         ORDER BY created_at DESC`,
        [userId]
      );

      return result.rows.map((row) => mapApiKeyRowToApiKey({ ...row, api_key: '' } as any, false));
    } catch (error: any) {
      logger.error('Get API keys by user ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch API keys',
      };
    }
  }

  /**
   * Get API key by ID
   */
  async getById(id: string): Promise<ApiKey | null> {
    try {
      const result = await query(
        `SELECT id, user_id, api_key_hash, key_name, permissions, rate_limit_per_hour, 
         is_active, last_used_at, expires_at, created_at, updated_at
         FROM system.api_keys WHERE id = $1`,
        [id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapApiKeyRowToApiKey({ ...result.rows[0], api_key: '' } as any, false);
    } catch (error: any) {
      logger.error('Get API key by ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch API key',
      };
    }
  }

  /**
   * Create API key
   */
  async create(data: CreateApiKeyData): Promise<{ apiKey: ApiKey; plainKey: string }> {
    try {
      const plainKey = this.generateApiKey();
      const apiKeyHash = await this.hashApiKey(plainKey);

      const createRow = mapCreateApiKeyDataToRow(data, plainKey, apiKeyHash);
      const columns = Object.keys(createRow);
      const placeholders = columns.map((_, index) => `$${index + 1}`);
      const values = Object.values(createRow);

      const result = await query(
        `INSERT INTO system.api_keys (${columns.join(', ')})
        VALUES (${placeholders.join(', ')})
        RETURNING id, user_id, api_key_hash, key_name, permissions, rate_limit_per_hour, 
         is_active, last_used_at, expires_at, created_at, updated_at`,
        values
      );

      const apiKey = mapApiKeyRowToApiKey({ ...result.rows[0], api_key: plainKey } as any, true);

      return { apiKey, plainKey };
    } catch (error: any) {
      logger.error('Create API key error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create API key',
      };
    }
  }

  /**
   * Revoke API key (set is_active to false)
   */
  async revoke(id: string): Promise<void> {
    try {
      const result = await query(
        `UPDATE system.api_keys
        SET is_active = false,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1`,
        [id]
      );

      if (result.rowCount === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'API key not found',
        };
      }
    } catch (error: any) {
      logger.error('Revoke API key error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to revoke API key',
      };
    }
  }

  /**
   * Validate API key
   */
  async validateApiKey(apiKey: string): Promise<ApiKey | null> {
    try {
      // Get all active API keys and check hash
      const result = await query(
        `SELECT id, user_id, api_key_hash, key_name, permissions, rate_limit_per_hour, 
         is_active, last_used_at, expires_at, created_at, updated_at
         FROM system.api_keys 
         WHERE is_active = true 
         AND (expires_at IS NULL OR expires_at > CURRENT_TIMESTAMP)`,
        []
      );

      for (const row of result.rows) {
        const isValid = await bcrypt.compare(apiKey, row.api_key_hash);
        if (isValid) {
          // Update last_used_at
          await query(
            `UPDATE system.api_keys
            SET last_used_at = CURRENT_TIMESTAMP
            WHERE id = $1`,
            [row.id]
          );

          return mapApiKeyRowToApiKey({ ...row, api_key: '' } as any, false);
        }
      }

      return null;
    } catch (error: any) {
      logger.error('Validate API key error:', error);
      return null;
    }
  }
}

export const apiKeyRepository = new ApiKeyRepository();



