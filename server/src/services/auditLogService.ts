/**
 * Audit Log Service - Business Logic Layer
 * 
 * Handles audit log business logic
 */

import { auditLogRepository } from '@/repositories/auditLogRepository';
import { AuditLog, CreateAuditLogData } from '@/types/system';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class AuditLogService {
  /**
   * Create audit log
   */
  async create(data: CreateAuditLogData): Promise<AuditLog> {
    try {
      return await auditLogRepository.create(data);
    } catch (error: any) {
      logger.error('Create audit log error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create audit log',
      };
    }
  }

  /**
   * Get audit logs by user ID
   */
  async getByUserId(userId: string, limit: number = 100): Promise<AuditLog[]> {
    try {
      return await auditLogRepository.getByUserId(userId, limit);
    } catch (error: any) {
      logger.error('Get audit logs by user ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch audit logs',
      };
    }
  }

  /**
   * Get audit logs by action type
   */
  async getByAction(actionType: string, limit: number = 100): Promise<AuditLog[]> {
    try {
      return await auditLogRepository.getByAction(actionType, limit);
    } catch (error: any) {
      logger.error('Get audit logs by action error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch audit logs',
      };
    }
  }
}

export const auditLogService = new AuditLogService();



