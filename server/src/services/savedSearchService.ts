/**
 * Saved Search Service - Business Logic Layer
 * 
 * Handles saved search business logic
 */

import { savedSearchRepository } from '@/repositories/savedSearchRepository';
import { SavedSearch, CreateSavedSearchData } from '@/types/system';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class SavedSearchService {
  /**
   * Get saved searches by user ID
   */
  async getByUserId(userId: string): Promise<SavedSearch[]> {
    try {
      return await savedSearchRepository.getByUserId(userId);
    } catch (error: any) {
      logger.error('Get saved searches error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch saved searches',
      };
    }
  }

  /**
   * Get saved search by ID
   */
  async getById(id: string, userId: string): Promise<SavedSearch> {
    try {
      const search = await savedSearchRepository.getById(id);
      if (!search) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Saved search not found',
        };
      }

      // Verify ownership
      if (search.userId !== userId) {
        throw {
          statusCode: HttpStatus.FORBIDDEN,
          message: 'Unauthorized',
        };
      }

      return search;
    } catch (error: any) {
      logger.error('Get saved search error:', error);
      if (error.statusCode) {
        throw error;
      }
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
      return await savedSearchRepository.create(data);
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
  async delete(id: string, userId: string): Promise<void> {
    try {
      // Verify ownership
      const search = await savedSearchRepository.getById(id);
      if (!search) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Saved search not found',
        };
      }

      if (search.userId !== userId) {
        throw {
          statusCode: HttpStatus.FORBIDDEN,
          message: 'Unauthorized',
        };
      }

      await savedSearchRepository.delete(id);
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

export const savedSearchService = new SavedSearchService();



