/**
 * Video Solution Repository - Data Access Layer
 * 
 * Handles data access for system.video_solutions table
 */

import { query } from '@/config/database';
import { VideoSolution, CreateVideoSolutionData, UpdateVideoSolutionData } from '@/types/system';
import {
  mapVideoSolutionRowToVideoSolution,
  mapCreateVideoSolutionDataToRow,
  mapUpdateVideoSolutionDataToRow,
} from '@/models/System';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class VideoSolutionRepository {
  /**
   * Get video solutions by problem ID
   */
  async getByProblemId(problemId: string): Promise<VideoSolution[]> {
    try {
      const result = await query(
        `SELECT 
          vs.*,
          vs.transcript,
          vs.chapters,
          vs.available_qualities,
          vs.thumbnail_url,
          vs.provider,
          vs.provider_video_id
        FROM system.video_solutions vs
        WHERE vs.problem_id = $1 
        ORDER BY vs.created_at DESC`,
        [problemId]
      );

      return result.rows.map((row) => mapVideoSolutionRowToVideoSolution(row as any));
    } catch (error: any) {
      logger.error('Get video solutions by problem ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch video solutions',
      };
    }
  }

  /**
   * Get video solution by ID
   */
  async getById(id: string): Promise<VideoSolution | null> {
    try {
      const result = await query(
        `SELECT 
          vs.*,
          vs.transcript,
          vs.chapters,
          vs.available_qualities,
          vs.thumbnail_url,
          vs.provider,
          vs.provider_video_id
        FROM system.video_solutions vs
        WHERE vs.id = $1`,
        [id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapVideoSolutionRowToVideoSolution(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Get video solution by ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch video solution',
      };
    }
  }

  /**
   * Create video solution
   */
  async create(data: CreateVideoSolutionData, createdBy: string | null): Promise<VideoSolution> {
    try {
      const createRow = mapCreateVideoSolutionDataToRow(data, createdBy);
      const columns = Object.keys(createRow);
      const placeholders = columns.map((_, index) => `$${index + 1}`);
      const values = Object.values(createRow);

      const result = await query(
        `INSERT INTO system.video_solutions (${columns.join(', ')})
        VALUES (${placeholders.join(', ')})
        RETURNING *`,
        values
      );

      return mapVideoSolutionRowToVideoSolution(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Create video solution error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create video solution',
      };
    }
  }

  /**
   * Update video solution
   */
  async update(id: string, data: UpdateVideoSolutionData): Promise<VideoSolution> {
    try {
      const updateRow = mapUpdateVideoSolutionDataToRow(data);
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
        const existing = await this.getById(id);
        if (!existing) {
          throw {
            statusCode: HttpStatus.NOT_FOUND,
            message: 'Video solution not found',
          };
        }
        return existing;
      }

      setClause.push(`updated_at = CURRENT_TIMESTAMP`);
      values.push(id);

      const result = await query(
        `UPDATE system.video_solutions
        SET ${setClause.join(', ')}
        WHERE id = $${paramIndex}
        RETURNING *`,
        values
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Video solution not found',
        };
      }

      return mapVideoSolutionRowToVideoSolution(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Update video solution error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update video solution',
      };
    }
  }

  /**
   * Delete video solution
   */
  async delete(id: string): Promise<void> {
    try {
      const result = await query(
        `DELETE FROM system.video_solutions WHERE id = $1`,
        [id]
      );

      if (result.rowCount === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Video solution not found',
        };
      }
    } catch (error: any) {
      logger.error('Delete video solution error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to delete video solution',
      };
    }
  }

  /**
   * Increment views count
   */
  async incrementViews(id: string): Promise<void> {
    try {
      await query(
        `UPDATE system.video_solutions
        SET views_count = views_count + 1
        WHERE id = $1`,
        [id]
      );
    } catch (error: any) {
      logger.error('Increment views error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to increment views',
      };
    }
  }
}

export const videoSolutionRepository = new VideoSolutionRepository();

