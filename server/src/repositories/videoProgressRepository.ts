/**
 * Video Progress Repository - Data Access Layer
 * 
 * Handles video progress tracking (stored in JSON or separate table)
 * Using a simple approach with user preferences or creating a new table
 */

import { query } from '@/config/database';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { VideoProgress } from '@/types/system';

class VideoProgressRepository {
  /**
   * Get video progress for user
   */
  async getByUserAndVideo(userId: string, videoId: string): Promise<VideoProgress | null> {
    try {
      // Store in a simple table or use JSONB in user_preferences
      // For now, using a query that checks if table exists, otherwise returns null
      const result = await query(
        `SELECT 
          user_id,
          video_id,
          current_time,
          watched_duration,
          is_completed,
          last_watched_at,
          created_at,
          updated_at
        FROM system.video_progress
        WHERE user_id = $1 AND video_id = $2`,
        [userId, videoId]
      ).catch(() => ({ rows: [] }));

      if (result.rows.length === 0) {
        return null;
      }

      const row = result.rows[0];
      return {
        userId: row.user_id,
        videoId: row.video_id,
        currentTime: parseFloat(row.current_time) || 0,
        watchedDuration: parseFloat(row.watched_duration) || 0,
        isCompleted: row.is_completed || false,
        lastWatchedAt: new Date(row.last_watched_at),
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
      };
    } catch (error: any) {
      // Table might not exist, return null
      return null;
    }
  }

  /**
   * Create or update video progress
   */
  async createOrUpdate(data: {
    userId: string;
    videoId: string;
    currentTime: number;
    watchedDuration: number;
    isCompleted?: boolean;
  }): Promise<VideoProgress> {
    try {
      const result = await query(
        `INSERT INTO system.video_progress 
         (user_id, video_id, current_time, watched_duration, is_completed, last_watched_at)
         VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP)
         ON CONFLICT (user_id, video_id) 
         DO UPDATE SET 
           current_time = EXCLUDED.current_time,
           watched_duration = GREATEST(video_progress.watched_duration, EXCLUDED.watched_duration),
           is_completed = EXCLUDED.is_completed OR video_progress.is_completed,
           last_watched_at = CURRENT_TIMESTAMP,
           updated_at = CURRENT_TIMESTAMP
         RETURNING *`,
        [
          data.userId,
          data.videoId,
          data.currentTime,
          data.watchedDuration,
          data.isCompleted || false,
        ]
      );

      const row = result.rows[0];
      return {
        userId: row.user_id,
        videoId: row.video_id,
        currentTime: parseFloat(row.current_time) || 0,
        watchedDuration: parseFloat(row.watched_duration) || 0,
        isCompleted: row.is_completed || false,
        lastWatchedAt: new Date(row.last_watched_at),
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
      };
    } catch (error: any) {
      // If table doesn't exist, log and return a mock progress
      logger.warn('Video progress table may not exist:', error);
      return {
        userId: data.userId,
        videoId: data.videoId,
        currentTime: data.currentTime,
        watchedDuration: data.watchedDuration,
        isCompleted: data.isCompleted || false,
        lastWatchedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    }
  }

  /**
   * Get all video progress for user
   */
  async getByUserId(userId: string): Promise<VideoProgress[]> {
    try {
      const result = await query(
        `SELECT * FROM system.video_progress
        WHERE user_id = $1
        ORDER BY last_watched_at DESC`,
        [userId]
      ).catch(() => ({ rows: [] }));

      return result.rows.map((row) => ({
        userId: row.user_id,
        videoId: row.video_id,
        currentTime: parseFloat(row.current_time) || 0,
        watchedDuration: parseFloat(row.watched_duration) || 0,
        isCompleted: row.is_completed || false,
        lastWatchedAt: new Date(row.last_watched_at),
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
      }));
    } catch (error: any) {
      logger.warn('Get video progress error:', error);
      return [];
    }
  }
}

export const videoProgressRepository = new VideoProgressRepository();



