/**
 * System Config Repository - Data Access Layer
 * 
 * Handles data access for admin.system_config table
 */

import { query } from '@/config/database';
import { SystemConfig, UpdateSystemConfigData } from '@/types/admin';
import {
  mapSystemConfigRowToSystemConfig,
  mapUpdateSystemConfigDataToRow,
} from '@/models/Admin';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class SystemConfigRepository {
  /**
   * Get all system configs
   */
  async getAll(): Promise<SystemConfig[]> {
    try {
      const result = await query(
        `SELECT * FROM admin.system_config 
        ORDER BY config_category, config_key`,
        []
      );

      return result.rows.map((row) => mapSystemConfigRowToSystemConfig(row as any));
    } catch (error: any) {
      logger.error('Get all system configs error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch system configs',
      };
    }
  }

  /**
   * Get system config by key
   */
  async getByKey(configKey: string): Promise<SystemConfig | null> {
    try {
      const result = await query(
        `SELECT * FROM admin.system_config WHERE config_key = $1`,
        [configKey]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapSystemConfigRowToSystemConfig(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Get system config by key error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch system config',
      };
    }
  }

  /**
   * Get public system configs
   */
  async getPublic(): Promise<SystemConfig[]> {
    try {
      const result = await query(
        `SELECT * FROM admin.system_config 
        WHERE is_public = true
        ORDER BY config_category, config_key`,
        []
      );

      return result.rows.map((row) => mapSystemConfigRowToSystemConfig(row as any));
    } catch (error: any) {
      logger.error('Get public system configs error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch public system configs',
      };
    }
  }

  /**
   * Create or update system config
   */
  async createOrUpdate(
    configKey: string,
    data: UpdateSystemConfigData,
    updatedBy: string | null
  ): Promise<SystemConfig> {
    try {
      const existing = await this.getByKey(configKey);
      const updateRow = mapUpdateSystemConfigDataToRow(data);

      if (existing) {
        // Update existing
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

        if (updatedBy !== null) {
          setClause.push(`updated_by = $${paramIndex}`);
          values.push(updatedBy);
          paramIndex++;
        }

        setClause.push(`updated_at = CURRENT_TIMESTAMP`);
        values.push(configKey);

        const result = await query(
          `UPDATE admin.system_config
          SET ${setClause.join(', ')}
          WHERE config_key = $${paramIndex}
          RETURNING *`,
          values
        );

        return mapSystemConfigRowToSystemConfig(result.rows[0] as any);
      } else {
        // Create new
        const columns = ['config_key', ...Object.keys(updateRow)];
        if (updatedBy !== null) {
          columns.push('updated_by');
        }
        const placeholders = columns.map((_, index) => `$${index + 1}`);
        const values = [configKey, ...Object.values(updateRow)];
        if (updatedBy !== null) {
          values.push(updatedBy);
        }

        const result = await query(
          `INSERT INTO admin.system_config (${columns.join(', ')})
          VALUES (${placeholders.join(', ')})
          RETURNING *`,
          values
        );

        return mapSystemConfigRowToSystemConfig(result.rows[0] as any);
      }
    } catch (error: any) {
      logger.error('Create or update system config error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create or update system config',
      };
    }
  }
}

export const systemConfigRepository = new SystemConfigRepository();



