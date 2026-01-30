/**
 * Admin Controller - Request/Response Handler
 * 
 * Handles HTTP requests for admin panel endpoints
 */

import { Request, Response } from 'express';
import { adminService } from '@/services/adminService';
import { sendSuccess, sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { RequestWithUser } from '@/types/common';

class AdminController {
  // ============================================================================
  // Admin User Management
  // ============================================================================

  /**
   * GET /api/admin/admins - Get all admin users
   */
  getAllAdmins = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const admins = await adminService.getAllAdmins();
      sendSuccess(res, admins, 'Admin users fetched successfully');
    } catch (error: any) {
      logger.error('Get all admins error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/admin/admins/:id - Get admin user by ID
   */
  getAdminById = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const admin = await adminService.getAdminById(id);
      sendSuccess(res, admin, 'Admin user fetched successfully');
    } catch (error: any) {
      logger.error('Get admin by ID error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/admin/admins - Create admin user
   */
  createAdmin = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const adminUser = (req as any).adminUser;
      const { userId, adminRole, permissions } = req.body;

      if (!userId || !adminRole) {
        sendError(res, 'User ID and admin role are required', HttpStatus.BAD_REQUEST);
        return;
      }

      const admin = await adminService.createAdmin(
        { userId, adminRole, permissions },
        adminUser?.id || null
      );
      sendSuccess(res, admin, 'Admin user created successfully');
    } catch (error: any) {
      logger.error('Create admin error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * PUT /api/admin/admins/:id/role - Update admin role
   */
  updateAdminRole = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { role } = req.body;

      if (!role) {
        sendError(res, 'Role is required', HttpStatus.BAD_REQUEST);
        return;
      }

      const admin = await adminService.updateAdminRole(id, role);
      sendSuccess(res, admin, 'Admin role updated successfully');
    } catch (error: any) {
      logger.error('Update admin role error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  // ============================================================================
  // System Config Management
  // ============================================================================

  /**
   * GET /api/admin/config - Get all system configs
   */
  getAllConfigs = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const configs = await adminService.getAllConfigs();
      sendSuccess(res, configs, 'System configs fetched successfully');
    } catch (error: any) {
      logger.error('Get all configs error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/admin/config/:key - Get system config by key
   */
  getConfigByKey = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { key } = req.params;
      const config = await adminService.getConfigByKey(key);
      if (!config) {
        sendError(res, 'Config not found', HttpStatus.NOT_FOUND);
        return;
      }
      sendSuccess(res, config, 'System config fetched successfully');
    } catch (error: any) {
      logger.error('Get config by key error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * PUT /api/admin/config/:key - Update system config
   */
  updateConfig = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const adminUser = (req as any).adminUser;
      const { key } = req.params;
      const { configValue, configType, configCategory, description, isPublic } = req.body;

      const config = await adminService.updateConfig(
        key,
        { configValue, configType, configCategory, description, isPublic },
        adminUser?.id || null
      );
      sendSuccess(res, config, 'System config updated successfully');
    } catch (error: any) {
      logger.error('Update config error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  // ============================================================================
  // Content Moderation
  // ============================================================================

  /**
   * GET /api/admin/reports - Get all content reports
   */
  getReports = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const filters = {
        reportStatus: req.query.reportStatus as any,
        resourceType: req.query.resourceType as any,
        priority: req.query.priority as any,
        assignedTo: req.query.assignedTo as any,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : undefined,
        offset: req.query.offset ? parseInt(req.query.offset as string, 10) : undefined,
      };

      const reports = await adminService.getReports(filters);
      sendSuccess(res, reports, 'Content reports fetched successfully');
    } catch (error: any) {
      logger.error('Get reports error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/admin/reports/:id - Get content report by ID
   */
  getReportById = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const report = await adminService.getReportById(id);
      sendSuccess(res, report, 'Content report fetched successfully');
    } catch (error: any) {
      logger.error('Get report by ID error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * PUT /api/admin/reports/:id/status - Update report status
   */
  updateReportStatus = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const adminUser = (req as any).adminUser;
      const { id } = req.params;
      const { status, reviewNotes } = req.body;

      if (!status) {
        sendError(res, 'Status is required', HttpStatus.BAD_REQUEST);
        return;
      }

      const report = await adminService.updateReportStatus(
        id,
        status,
        adminUser?.id || null,
        reviewNotes || null
      );
      sendSuccess(res, report, 'Report status updated successfully');
    } catch (error: any) {
      logger.error('Update report status error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * PUT /api/admin/reports/:id/assign - Assign report to admin
   */
  assignReport = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const adminUser = (req as any).adminUser;
      const { id } = req.params;

      if (!adminUser?.id) {
        sendError(res, 'Admin user not found', HttpStatus.UNAUTHORIZED);
        return;
      }

      const report = await adminService.assignReport(id, adminUser.id);
      sendSuccess(res, report, 'Report assigned successfully');
    } catch (error: any) {
      logger.error('Assign report error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  // ============================================================================
  // User Management
  // ============================================================================

  /**
   * GET /api/admin/users/:userId/warnings - Get user warnings
   */
  getUserWarnings = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { userId } = req.params;
      const warnings = await adminService.getWarningsByUserId(userId);
      sendSuccess(res, warnings, 'User warnings fetched successfully');
    } catch (error: any) {
      logger.error('Get user warnings error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/admin/users/:userId/warn - Create warning
   */
  createWarning = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const adminUser = (req as any).adminUser;
      const { userId } = req.params;
      const { warningType, warningReason, warningDescription, severity, expiresAt, relatedReportId } = req.body;

      if (!warningType || !warningReason) {
        sendError(res, 'Warning type and reason are required', HttpStatus.BAD_REQUEST);
        return;
      }

      if (!adminUser?.id) {
        sendError(res, 'Admin user not found', HttpStatus.UNAUTHORIZED);
        return;
      }

      const warning = await adminService.createWarning(
        {
          userId,
          warningType,
          warningReason,
          warningDescription,
          severity,
          expiresAt: expiresAt ? new Date(expiresAt) : undefined,
          relatedReportId,
        },
        adminUser.id
      );
      sendSuccess(res, warning, 'Warning created successfully');
    } catch (error: any) {
      logger.error('Create warning error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/admin/users/:userId/suspend - Suspend user
   */
  suspendUser = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const adminUser = (req as any).adminUser;
      const { userId } = req.params;
      const { reason } = req.body;

      if (!reason) {
        sendError(res, 'Reason is required', HttpStatus.BAD_REQUEST);
        return;
      }

      if (!adminUser?.id) {
        sendError(res, 'Admin user not found', HttpStatus.UNAUTHORIZED);
        return;
      }

      await adminService.suspendUser(userId, reason, adminUser.id);
      sendSuccess(res, null, 'User suspended successfully');
    } catch (error: any) {
      logger.error('Suspend user error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/admin/users/:userId/ban - Ban user
   */
  banUser = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const adminUser = (req as any).adminUser;
      const { userId } = req.params;
      const { reason, expiresAt } = req.body;

      if (!reason) {
        sendError(res, 'Reason is required', HttpStatus.BAD_REQUEST);
        return;
      }

      if (!adminUser?.id) {
        sendError(res, 'Admin user not found', HttpStatus.UNAUTHORIZED);
        return;
      }

      await adminService.banUser(
        userId,
        reason,
        adminUser.id,
        expiresAt ? new Date(expiresAt) : undefined
      );
      sendSuccess(res, null, 'User banned successfully');
    } catch (error: any) {
      logger.error('Ban user error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  // ============================================================================
  // Analytics & Monitoring
  // ============================================================================

  /**
   * GET /api/admin/dashboard/stats - Get dashboard statistics
   */
  getDashboardStats = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const stats = await adminService.getDashboardStats();
      sendSuccess(res, stats, 'Dashboard statistics fetched successfully');
    } catch (error: any) {
      logger.error('Get dashboard stats error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };
}

export const adminController = new AdminController();
