/**
 * Auth Tokens Repository - Token Management
 * Handles email verification, password reset, and refresh tokens
 */

import { query } from '@/config/database';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { TokenInfo, RefreshTokenInfo } from '@/types/auth';

class AuthTokensRepository {
  /**
   * Create a token (email verification, password reset, etc.)
   */
  async createToken(
    userId: string,
    token: string,
    tokenType: 'email_verification' | 'password_reset' | 'refresh_token',
    expiresAt: Date
  ): Promise<TokenInfo> {
    try {
      const result = await query(
        `INSERT INTO users.user_tokens (user_id, token, token_type, expires_at)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [userId, token, tokenType, expiresAt]
      );

      return this.mapRowToTokenInfo(result.rows[0]);
    } catch (error: any) {
      logger.error('Create token error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create token',
      };
    }
  }

  /**
   * Find token by value
   */
  async findTokenByValue(token: string, tokenType?: string): Promise<TokenInfo | null> {
    try {
      let queryText = `SELECT * FROM users.user_tokens WHERE token = $1`;
      const values: any[] = [token];

      if (tokenType) {
        queryText += ` AND token_type = $2`;
        values.push(tokenType);
      }

      queryText += ` AND is_used = false AND expires_at > CURRENT_TIMESTAMP ORDER BY created_at DESC LIMIT 1`;

      const result = await query(queryText, values);

      return result.rows.length > 0 ? this.mapRowToTokenInfo(result.rows[0]) : null;
    } catch (error: any) {
      logger.error('Find token error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to find token',
      };
    }
  }

  /**
   * Mark token as used
   */
  async markTokenAsUsed(tokenId: string): Promise<void> {
    try {
      await query(
        `UPDATE users.user_tokens 
         SET is_used = true, used_at = CURRENT_TIMESTAMP 
         WHERE id = $1`,
        [tokenId]
      );
    } catch (error: any) {
      logger.error('Mark token as used error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to mark token as used',
      };
    }
  }

  /**
   * Delete expired tokens
   */
  async deleteExpiredTokens(): Promise<number> {
    try {
      const result = await query(
        `DELETE FROM users.user_tokens 
         WHERE expires_at < CURRENT_TIMESTAMP`,
        []
      );
      return result.rowCount || 0;
    } catch (error: any) {
      logger.error('Delete expired tokens error:', error);
      return 0;
    }
  }

  /**
   * Create refresh token
   */
  async createRefreshToken(
    userId: string,
    token: string,
    expiresAt: Date,
    deviceInfo?: string,
    ipAddress?: string
  ): Promise<RefreshTokenInfo> {
    try {
      const result = await query(
        `INSERT INTO users.refresh_tokens (user_id, token, expires_at, device_info, ip_address)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT ON CONSTRAINT refresh_tokens_token_key DO UPDATE SET
           user_id = EXCLUDED.user_id,
           expires_at = EXCLUDED.expires_at,
           device_info = EXCLUDED.device_info,
           ip_address = EXCLUDED.ip_address,
           is_revoked = false,
           revoked_at = NULL
         RETURNING *`,
        [userId, token, expiresAt, deviceInfo || null, ipAddress || null]
      );

      return this.mapRowToRefreshTokenInfo(result.rows[0]);
    } catch (error: any) {
      // If it's a duplicate key error, try to fetch the existing token
      if (error.code === '23505') {
        logger.warn('Refresh token already exists, fetching existing token');
        const existing = await this.findRefreshTokenByTokenAnyStatus(token);
        if (existing) {
          // Update it to be active if it was revoked
          if (existing.isRevoked) {
            await query(
              `UPDATE users.refresh_tokens 
               SET is_revoked = false, revoked_at = NULL, expires_at = $1
               WHERE token = $2`,
              [expiresAt, token]
            );
            return { ...existing, isRevoked: false, revokedAt: undefined, expiresAt };
          }
          return existing;
        }
      }
      logger.error('Create refresh token error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create refresh token',
      };
    }
  }

  /**
   * Find refresh token by token value (regardless of revoked/expired status)
   */
  async findRefreshTokenByTokenAnyStatus(token: string): Promise<RefreshTokenInfo | null> {
    try {
      const result = await query(
        `SELECT * FROM users.refresh_tokens 
         WHERE token = $1 
         LIMIT 1`,
        [token]
      );

      return result.rows.length > 0 ? this.mapRowToRefreshTokenInfo(result.rows[0]) : null;
    } catch (error: any) {
      logger.error('Find refresh token (any status) error:', error);
      return null;
    }
  }

  /**
   * Find refresh token
   */
  async findRefreshToken(token: string): Promise<RefreshTokenInfo | null> {
    try {
      const result = await query(
        `SELECT * FROM users.refresh_tokens 
         WHERE token = $1 
         AND is_revoked = false 
         AND expires_at > CURRENT_TIMESTAMP 
         LIMIT 1`,
        [token]
      );

      return result.rows.length > 0 ? this.mapRowToRefreshTokenInfo(result.rows[0]) : null;
    } catch (error: any) {
      logger.error('Find refresh token error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to find refresh token',
      };
    }
  }

  /**
   * Revoke refresh token
   */
  async revokeRefreshToken(token: string): Promise<void> {
    try {
      await query(
        `UPDATE users.refresh_tokens 
         SET is_revoked = true, revoked_at = CURRENT_TIMESTAMP 
         WHERE token = $1`,
        [token]
      );
    } catch (error: any) {
      logger.error('Revoke refresh token error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to revoke refresh token',
      };
    }
  }

  /**
   * Revoke all refresh tokens for a user
   */
  async revokeAllUserTokens(userId: string): Promise<void> {
    try {
      await query(
        `UPDATE users.refresh_tokens 
         SET is_revoked = true, revoked_at = CURRENT_TIMESTAMP 
         WHERE user_id = $1 AND is_revoked = false`,
        [userId]
      );
    } catch (error: any) {
      logger.error('Revoke all user tokens error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to revoke tokens',
      };
    }
  }

  /**
   * Get user's active sessions (refresh tokens)
   */
  async getUserSessions(userId: string): Promise<RefreshTokenInfo[]> {
    try {
      const result = await query(
        `SELECT * FROM users.refresh_tokens 
         WHERE user_id = $1 
         AND is_revoked = false 
         AND expires_at > CURRENT_TIMESTAMP 
         ORDER BY created_at DESC`,
        [userId]
      );

      return result.rows.map((row) => this.mapRowToRefreshTokenInfo(row));
    } catch (error: any) {
      logger.error('Get user sessions error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get user sessions',
      };
    }
  }

  /**
   * Delete expired refresh tokens
   */
  async deleteExpiredRefreshTokens(): Promise<number> {
    try {
      const result = await query(
        `DELETE FROM users.refresh_tokens 
         WHERE expires_at < CURRENT_TIMESTAMP OR (is_revoked = true AND revoked_at < CURRENT_TIMESTAMP - INTERVAL '30 days')`,
        []
      );
      return result.rowCount || 0;
    } catch (error: any) {
      logger.error('Delete expired refresh tokens error:', error);
      return 0;
    }
  }

  // Helper methods
  private mapRowToTokenInfo(row: any): TokenInfo {
    return {
      id: row.id,
      userId: row.user_id,
      token: row.token,
      tokenType: row.token_type,
      expiresAt: row.expires_at,
      isUsed: row.is_used,
      usedAt: row.used_at || undefined,
      createdAt: row.created_at,
    };
  }

  private mapRowToRefreshTokenInfo(row: any): RefreshTokenInfo {
    return {
      id: row.id,
      userId: row.user_id,
      token: row.token,
      deviceInfo: row.device_info || undefined,
      ipAddress: row.ip_address || undefined,
      expiresAt: row.expires_at,
      isRevoked: row.is_revoked,
      revokedAt: row.revoked_at || undefined,
      createdAt: row.created_at,
    };
  }
}

export const authTokensRepository = new AuthTokensRepository();





