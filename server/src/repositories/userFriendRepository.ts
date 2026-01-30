/**
 * User Friend Repository - Data Access Layer
 * 
 * Handles data access for users.user_friends table
 */

import { query } from '@/config/database';
import { UserFriend } from '@/types/social';
import { mapUserFriendRowToUserFriend } from '@/models/Social';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class UserFriendRepository {
  /**
   * Get friends by user ID (accepted friendships only)
   */
  async getByUserId(userId: string): Promise<UserFriend[]> {
    try {
      const result = await query(
        `SELECT * FROM users.user_friends 
        WHERE (user_id = $1 OR friend_id = $1) 
        AND status = 'accepted'
        ORDER BY accepted_at DESC`,
        [userId]
      );

      return result.rows.map((row) => mapUserFriendRowToUserFriend(row as any));
    } catch (error: any) {
      logger.error('Get friends by user ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch friends',
      };
    }
  }

  /**
   * Get friendship between two users
   */
  async getFriendship(userId1: string, userId2: string): Promise<UserFriend | null> {
    try {
      const result = await query(
        `SELECT * FROM users.user_friends 
        WHERE (user_id = $1 AND friend_id = $2) 
        OR (user_id = $2 AND friend_id = $1)
        LIMIT 1`,
        [userId1, userId2]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapUserFriendRowToUserFriend(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Get friendship error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch friendship',
      };
    }
  }

  /**
   * Add friend (create friend request)
   */
  async addFriend(userId: string, friendId: string): Promise<UserFriend> {
    try {
      // Check if friendship already exists
      const existing = await this.getFriendship(userId, friendId);
      if (existing) {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Friendship already exists',
        };
      }

      // Check if trying to add self
      if (userId === friendId) {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Cannot add yourself as a friend',
        };
      }

      const result = await query(
        `INSERT INTO users.user_friends 
        (user_id, friend_id, status, requested_at)
        VALUES ($1, $2, 'pending', CURRENT_TIMESTAMP)
        RETURNING *`,
        [userId, friendId]
      );

      return mapUserFriendRowToUserFriend(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Add friend error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to add friend',
      };
    }
  }

  /**
   * Remove friend (delete friendship)
   */
  async removeFriend(userId: string, friendId: string): Promise<void> {
    try {
      const result = await query(
        `DELETE FROM users.user_friends 
        WHERE (user_id = $1 AND friend_id = $2) 
        OR (user_id = $2 AND friend_id = $1)`,
        [userId, friendId]
      );

      if (result.rowCount === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Friendship not found',
        };
      }
    } catch (error: any) {
      logger.error('Remove friend error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to remove friend',
      };
    }
  }

  /**
   * Get friend requests (pending requests where user is the recipient)
   */
  async getFriendRequests(userId: string): Promise<UserFriend[]> {
    try {
      const result = await query(
        `SELECT * FROM users.user_friends 
        WHERE friend_id = $1 AND status = 'pending'
        ORDER BY requested_at DESC`,
        [userId]
      );

      return result.rows.map((row) => mapUserFriendRowToUserFriend(row as any));
    } catch (error: any) {
      logger.error('Get friend requests error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch friend requests',
      };
    }
  }

  /**
   * Accept friend request
   */
  async acceptFriendRequest(friendshipId: string): Promise<UserFriend> {
    try {
      const result = await query(
        `UPDATE users.user_friends 
        SET status = 'accepted',
            accepted_at = CURRENT_TIMESTAMP,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1 AND status = 'pending'
        RETURNING *`,
        [friendshipId]
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Friend request not found or already processed',
        };
      }

      return mapUserFriendRowToUserFriend(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Accept friend request error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to accept friend request',
      };
    }
  }

  /**
   * Reject friend request
   */
  async rejectFriendRequest(friendshipId: string): Promise<void> {
    try {
      const result = await query(
        `UPDATE users.user_friends 
        SET status = 'rejected',
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1 AND status = 'pending'`,
        [friendshipId]
      );

      if (result.rowCount === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Friend request not found or already processed',
        };
      }
    } catch (error: any) {
      logger.error('Reject friend request error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to reject friend request',
      };
    }
  }
}

export const userFriendRepository = new UserFriendRepository();



