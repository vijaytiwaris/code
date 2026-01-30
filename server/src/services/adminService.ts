/**
 * Admin Service - Business Logic Layer
 * 
 * Handles admin panel business logic
 */

import { adminUserRepository } from '@/repositories/adminUserRepository';
import { systemConfigRepository } from '@/repositories/systemConfigRepository';
import { contentReportRepository } from '@/repositories/contentReportRepository';
import { userWarningRepository } from '@/repositories/userWarningRepository';
import { userRepository } from '@/repositories/userRepository';
import { problemRepository } from '@/repositories/problemRepository';
import { query } from '@/config/database';
import {
  AdminUser,
  SystemConfig,
  ContentReport,
  UserWarning,
  CreateAdminUserData,
  UpdateSystemConfigData,
  CreateReportData,
  CreateWarningData,
  ReportFilters,
} from '@/types/admin';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class AdminService {
  // ============================================================================
  // Admin User Management
  // ============================================================================

  /**
   * Get all admin users
   */
  async getAllAdmins(): Promise<AdminUser[]> {
    try {
      return await adminUserRepository.getAll();
    } catch (error: any) {
      logger.error('Get all admins error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch admin users',
      };
    }
  }

  /**
   * Get admin user by ID
   */
  async getAdminById(id: string): Promise<AdminUser> {
    try {
      const admin = await adminUserRepository.getById(id);
      if (!admin) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Admin user not found',
        };
      }
      return admin;
    } catch (error: any) {
      logger.error('Get admin by ID error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch admin user',
      };
    }
  }

  /**
   * Create admin user
   */
  async createAdmin(data: CreateAdminUserData, createdBy: string | null): Promise<AdminUser> {
    try {
      // Check if user already has admin access
      const existing = await adminUserRepository.getByUserId(data.userId);
      if (existing) {
        throw {
          statusCode: HttpStatus.CONFLICT,
          message: 'User already has admin access',
        };
      }

      return await adminUserRepository.create(data, createdBy);
    } catch (error: any) {
      logger.error('Create admin error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create admin user',
      };
    }
  }

  /**
   * Update admin role
   */
  async updateAdminRole(id: string, role: string): Promise<AdminUser> {
    try {
      return await adminUserRepository.updateRole(id, role);
    } catch (error: any) {
      logger.error('Update admin role error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update admin role',
      };
    }
  }

  // ============================================================================
  // System Config Management
  // ============================================================================

  /**
   * Get all system configs
   */
  async getAllConfigs(): Promise<SystemConfig[]> {
    try {
      return await systemConfigRepository.getAll();
    } catch (error: any) {
      logger.error('Get all configs error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch system configs',
      };
    }
  }

  /**
   * Get system config by key
   */
  async getConfigByKey(configKey: string): Promise<SystemConfig | null> {
    try {
      return await systemConfigRepository.getByKey(configKey);
    } catch (error: any) {
      logger.error('Get config by key error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch system config',
      };
    }
  }

  /**
   * Update system config
   */
  async updateConfig(
    configKey: string,
    data: UpdateSystemConfigData,
    updatedBy: string | null
  ): Promise<SystemConfig> {
    try {
      return await systemConfigRepository.createOrUpdate(configKey, data, updatedBy);
    } catch (error: any) {
      logger.error('Update config error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update system config',
      };
    }
  }

  // ============================================================================
  // Content Moderation
  // ============================================================================

  /**
   * Get all content reports
   */
  async getReports(filters?: ReportFilters): Promise<ContentReport[]> {
    try {
      return await contentReportRepository.getAll(filters);
    } catch (error: any) {
      logger.error('Get reports error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch content reports',
      };
    }
  }

  /**
   * Get content report by ID
   */
  async getReportById(id: string): Promise<ContentReport> {
    try {
      const report = await contentReportRepository.getById(id);
      if (!report) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Content report not found',
        };
      }
      return report;
    } catch (error: any) {
      logger.error('Get report by ID error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch content report',
      };
    }
  }

  /**
   * Create content report
   */
  async createReport(data: CreateReportData): Promise<ContentReport> {
    try {
      return await contentReportRepository.create(data);
    } catch (error: any) {
      logger.error('Create report error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create content report',
      };
    }
  }

  /**
   * Update report status
   */
  async updateReportStatus(
    id: string,
    status: string,
    reviewedBy: string | null,
    reviewNotes: string | null
  ): Promise<ContentReport> {
    try {
      return await contentReportRepository.updateStatus(id, status, reviewedBy, reviewNotes);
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
  async assignReport(id: string, adminId: string): Promise<ContentReport> {
    try {
      return await contentReportRepository.assignTo(id, adminId);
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

  // ============================================================================
  // User Warnings
  // ============================================================================

  /**
   * Get warnings by user ID
   */
  async getWarningsByUserId(userId: string): Promise<UserWarning[]> {
    try {
      return await userWarningRepository.getByUserId(userId);
    } catch (error: any) {
      logger.error('Get warnings error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch warnings',
      };
    }
  }

  /**
   * Create warning
   */
  async createWarning(data: CreateWarningData, issuedBy: string): Promise<UserWarning> {
    try {
      return await userWarningRepository.create(data, issuedBy);
    } catch (error: any) {
      logger.error('Create warning error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create warning',
      };
    }
  }

  // ============================================================================
  // User Management
  // ============================================================================

  /**
   * Suspend user
   */
  async suspendUser(userId: string, reason: string, adminId: string): Promise<void> {
    try {
      // Update user status (assuming there's a status field)
      // This would need to be implemented based on your user schema
      await query(
        `UPDATE users.users_credentials 
        SET account_status = 'suspended'
        WHERE id = $1`,
        [userId]
      );

      // Create warning
      await this.createWarning(
        {
          userId,
          warningType: 'suspension',
          warningReason: reason,
          severity: 'high',
        },
        adminId
      );
    } catch (error: any) {
      logger.error('Suspend user error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to suspend user',
      };
    }
  }

  /**
   * Ban user
   */
  async banUser(userId: string, reason: string, adminId: string, expiresAt?: Date): Promise<void> {
    try {
      // Update user status
      await query(
        `UPDATE users.users_credentials 
        SET account_status = 'banned'
        WHERE id = $1`,
        [userId]
      );

      // Create warning
      await this.createWarning(
        {
          userId,
          warningType: 'ban',
          warningReason: reason,
          severity: 'critical',
          expiresAt,
        },
        adminId
      );
    } catch (error: any) {
      logger.error('Ban user error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to ban user',
      };
    }
  }

  // ============================================================================
  // Analytics & Monitoring
  // ============================================================================

  /**
   * Get dashboard statistics
   */
  async getDashboardStats(): Promise<any> {
    try {
      const [
        totalUsers,
        activeUsers,
        totalProblems,
        pendingReports,
        pendingReviews,
      ] = await Promise.all([
        query(`SELECT COUNT(*) as count FROM users.users_credentials`),
        query(`
          SELECT COUNT(*) as count 
          FROM users.users_account_info 
          WHERE account_status = 'active'
        `),
        query(`SELECT COUNT(*) as count FROM problems.problems`),
        query(`SELECT COUNT(*) as count FROM admin.content_reports WHERE report_status = 'pending'`),
        query(`SELECT COUNT(*) as count FROM admin.problem_review_queue WHERE review_status = 'pending'`),
      ]);

      return {
        totalUsers: parseInt(totalUsers.rows[0]?.count || '0', 10),
        activeUsers: parseInt(activeUsers.rows[0]?.count || '0', 10),
        totalProblems: parseInt(totalProblems.rows[0]?.count || '0', 10),
        pendingReports: parseInt(pendingReports.rows[0]?.count || '0', 10),
        pendingReviews: parseInt(pendingReviews.rows[0]?.count || '0', 10),
      };
    } catch (error: any) {
      logger.error('Get dashboard stats error:', {
        message: error.message,
        stack: error.stack,
        code: error.code,
        detail: error.detail,
      });
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to fetch dashboard statistics',
      };
    }
  }
}

export const adminService = new AdminService();
