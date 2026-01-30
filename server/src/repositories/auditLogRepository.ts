/**
 * Audit Log Repository - Data Access Layer
 * 
 * Handles data access for system.audit_logs table
 */

import { query } from '@/config/database';
import { AuditLog, CreateAuditLogData } from '@/types/system';
import {
  mapAuditLogRowToAuditLog,
  mapCreateAuditLogDataToRow,
} from '@/models/System';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class AuditLogRepository {
  /**
   * Create audit log
   */
  async create(data: CreateAuditLogData): Promise<AuditLog> {
    try {
      const createRow = mapCreateAuditLogDataToRow(data);
      const columns = Object.keys(createRow);
      const placeholders = columns.map((_, index) => `$${index + 1}`);
      const values = Object.values(createRow);

      const result = await query(
        `INSERT INTO system.audit_logs (${columns.join(', ')})
        VALUES (${placeholders.join(', ')})
        RETURNING *`,
        values
      );

      return mapAuditLogRowToAuditLog(result.rows[0] as any);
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
      const result = await query(
        `SELECT * FROM system.audit_logs 
        WHERE user_id = $1 
        ORDER BY created_at DESC
        LIMIT $2`,
        [userId, limit]
      );

      return result.rows.map((row) => mapAuditLogRowToAuditLog(row as any));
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
      const result = await query(
        `SELECT * FROM system.audit_logs 
        WHERE action_type = $1 
        ORDER BY created_at DESC
        LIMIT $2`,
        [actionType, limit]
      );

      return result.rows.map((row) => mapAuditLogRowToAuditLog(row as any));
    } catch (error: any) {
      logger.error('Get audit logs by action error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch audit logs',
      };
    }
  }
}

export const auditLogRepository = new AuditLogRepository();



