/**
 * Saved Search Repository - Data Access Layer
 * 
 * Handles data access for system.saved_searches table
 */

import { query } from '@/config/database';
import { SavedSearch, CreateSavedSearchData } from '@/types/system';
import {
  mapSavedSearchRowToSavedSearch,
  mapCreateSavedSearchDataToRow,
} from '@/models/System';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class SavedSearchRepository {
  /**
   * Get saved searches by user ID
   */
  async getByUserId(userId: string): Promise<SavedSearch[]> {
    try {
      const result = await query(
        `SELECT * FROM system.saved_searches 
        WHERE user_id = $1 
        ORDER BY created_at DESC`,
        [userId]
      );

      return result.rows.map((row) => mapSavedSearchRowToSavedSearch(row as any));
    } catch (error: any) {
      logger.error('Get saved searches by user ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch saved searches',
      };
    }
  }

  /**
   * Get saved search by ID
   */
  async getById(id: string): Promise<SavedSearch | null> {
    try {
      const result = await query(
        `SELECT * FROM system.saved_searches WHERE id = $1`,
        [id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapSavedSearchRowToSavedSearch(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Get saved search by ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch saved search',
      };
    }
  }

  /**
   * Create saved search
   */
  async create(data: CreateSavedSearchData): Promise<SavedSearch> {
    try {
      const createRow = mapCreateSavedSearchDataToRow(data);
      const columns = Object.keys(createRow);
      const placeholders = columns.map((_, index) => `$${index + 1}`);
      const values = Object.values(createRow);

      const result = await query(
        `INSERT INTO system.saved_searches (${columns.join(', ')})
        VALUES (${placeholders.join(', ')})
        RETURNING *`,
        values
      );

      return mapSavedSearchRowToSavedSearch(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Create saved search error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create saved search',
      };
    }
  }

  /**
   * Delete saved search
   */
  async delete(id: string): Promise<void> {
    try {
      const result = await query(
        `DELETE FROM system.saved_searches WHERE id = $1`,
        [id]
      );

      if (result.rowCount === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Saved search not found',
        };
      }
    } catch (error: any) {
      logger.error('Delete saved search error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to delete saved search',
      };
    }
  }
}

export const savedSearchRepository = new SavedSearchRepository();



