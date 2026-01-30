/**
 * API Key Service - Business Logic Layer
 * 
 * Handles API key business logic
 */

import { apiKeyRepository } from '@/repositories/apiKeyRepository';
import { ApiKey, CreateApiKeyData } from '@/types/system';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class ApiKeyService {
  /**
   * Get API keys by user ID
   */
  async getByUserId(userId: string): Promise<ApiKey[]> {
    try {
      return await apiKeyRepository.getByUserId(userId);
    } catch (error: any) {
      logger.error('Get API keys error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch API keys',
      };
    }
  }

  /**
   * Get API key by ID
   */
  async getById(id: string, userId: string): Promise<ApiKey> {
    try {
      const apiKey = await apiKeyRepository.getById(id);
      if (!apiKey) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'API key not found',
        };
      }

      // Verify ownership
      if (apiKey.userId !== userId) {
        throw {
          statusCode: HttpStatus.FORBIDDEN,
          message: 'Unauthorized',
        };
      }

      return apiKey;
    } catch (error: any) {
      logger.error('Get API key error:', error);
      if (error.statusCode) {
        throw error;
      }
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
      return await apiKeyRepository.create(data);
    } catch (error: any) {
      logger.error('Create API key error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create API key',
      };
    }
  }

  /**
   * Revoke API key
   */
  async revoke(id: string, userId: string): Promise<void> {
    try {
      // Verify ownership
      const apiKey = await apiKeyRepository.getById(id);
      if (!apiKey) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'API key not found',
        };
      }

      if (apiKey.userId !== userId) {
        throw {
          statusCode: HttpStatus.FORBIDDEN,
          message: 'Unauthorized',
        };
      }

      await apiKeyRepository.revoke(id);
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
      return await apiKeyRepository.validateApiKey(apiKey);
    } catch (error: any) {
      logger.error('Validate API key error:', error);
      return null;
    }
  }
}

export const apiKeyService = new ApiKeyService();



