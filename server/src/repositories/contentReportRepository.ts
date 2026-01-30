/**
 * Content Report Repository - Data Access Layer
 * 
 * Handles data access for admin.content_reports table
 */

import { query } from '@/config/database';
import { ContentReport, CreateReportData, ReportFilters } from '@/types/admin';
import {
  mapContentReportRowToContentReport,
  mapCreateReportDataToRow,
} from '@/models/Admin';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class ContentReportRepository {
  /**
   * Get all content reports with filters
   */
  async getAll(filters?: ReportFilters): Promise<ContentReport[]> {
    try {
      let sql = `SELECT * FROM admin.content_reports WHERE 1=1`;
      const params: any[] = [];
      let paramIndex = 1;

      if (filters?.reportStatus) {
        sql += ` AND report_status = $${paramIndex}`;
        params.push(filters.reportStatus);
        paramIndex++;
      }

      if (filters?.resourceType) {
        sql += ` AND resource_type = $${paramIndex}`;
        params.push(filters.resourceType);
        paramIndex++;
      }

      if (filters?.priority) {
        sql += ` AND priority = $${paramIndex}`;
        params.push(filters.priority);
        paramIndex++;
      }

      if (filters?.assignedTo !== undefined) {
        if (filters.assignedTo === null) {
          sql += ` AND assigned_to IS NULL`;
        } else {
          sql += ` AND assigned_to = $${paramIndex}`;
          params.push(filters.assignedTo);
          paramIndex++;
        }
      }

      sql += ` ORDER BY created_at DESC`;

      if (filters?.limit) {
        sql += ` LIMIT $${paramIndex}`;
        params.push(filters.limit);
        paramIndex++;
      }

      if (filters?.offset) {
        sql += ` OFFSET $${paramIndex}`;
        params.push(filters.offset);
      }

      const result = await query(sql, params);

      return result.rows.map((row) => mapContentReportRowToContentReport(row as any));
    } catch (error: any) {
      logger.error('Get all content reports error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch content reports',
      };
    }
  }

  /**
   * Get content report by ID
   */
  async getById(id: string): Promise<ContentReport | null> {
    try {
      const result = await query(
        `SELECT * FROM admin.content_reports WHERE id = $1`,
        [id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapContentReportRowToContentReport(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Get content report by ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch content report',
      };
    }
  }

  /**
   * Create content report
   */
  async create(data: CreateReportData): Promise<ContentReport> {
    try {
      const createRow = mapCreateReportDataToRow(data);
      const columns = Object.keys(createRow);
      const placeholders = columns.map((_, index) => `$${index + 1}`);
      const values = Object.values(createRow);

      const result = await query(
        `INSERT INTO admin.content_reports (${columns.join(', ')})
        VALUES (${placeholders.join(', ')})
        RETURNING *`,
        values
      );

      return mapContentReportRowToContentReport(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Create content report error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create content report',
      };
    }
  }

  /**
   * Update report status
   */
  async updateStatus(id: string, status: string, reviewedBy: string | null, reviewNotes: string | null): Promise<ContentReport> {
    try {
      const result = await query(
        `UPDATE admin.content_reports
        SET report_status = $1,
            reviewed_by = $2,
            review_notes = $3,
            reviewed_at = CASE WHEN $1 IN ('resolved', 'dismissed', 'false_positive') THEN CURRENT_TIMESTAMP ELSE reviewed_at END,
            resolved_at = CASE WHEN $1 = 'resolved' THEN CURRENT_TIMESTAMP ELSE resolved_at END,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $4
        RETURNING *`,
        [status, reviewedBy, reviewNotes, id]
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Content report not found',
        };
      }

      return mapContentReportRowToContentReport(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Update report status error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update report status',
      };
    }
  }

  /**
   * Assign report to admin
   */
  async assignTo(id: string, adminId: string): Promise<ContentReport> {
    try {
      const result = await query(
        `UPDATE admin.content_reports
        SET assigned_to = $1,
            report_status = CASE WHEN report_status = 'pending' THEN 'reviewing' ELSE report_status END,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING *`,
        [adminId, id]
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Content report not found',
        };
      }

      return mapContentReportRowToContentReport(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Assign report error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to assign report',
      };
    }
  }
}

export const contentReportRepository = new ContentReportRepository();



