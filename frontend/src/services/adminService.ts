/**
 * Admin Service
 * 
 * API calls for admin panel operations
 */

import { apiService } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import {
  AdminUser,
  SystemConfig,
  ContentReport,
  UserWarning,
  AdminDashboardStats,
  ReportFilters,
} from '@/types/admin';
import { ApiResponse } from '@/types/api';

class AdminService {
  /**
   * Get dashboard statistics
   * GET /api/admin/dashboard/stats
   */
  async getDashboardStats(): Promise<ApiResponse<AdminDashboardStats>> {
    return apiService.get(API_ENDPOINTS.ADMIN.DASHBOARD_STATS);
  }

  /**
   * Get all admin users
   * GET /api/admin/admins
   */
  async getAllAdmins(): Promise<ApiResponse<AdminUser[]>> {
    return apiService.get(API_ENDPOINTS.ADMIN.ADMINS);
  }

  /**
   * Get admin user by ID
   * GET /api/admin/admins/:id
   */
  async getAdminById(id: string): Promise<ApiResponse<AdminUser>> {
    return apiService.get(`${API_ENDPOINTS.ADMIN.ADMIN_BY_ID}/${id}`);
  }

  /**
   * Create admin user
   * POST /api/admin/admins
   */
  async createAdmin(data: { userId: string; adminRole: string; permissions?: any }): Promise<ApiResponse<AdminUser>> {
    return apiService.post(API_ENDPOINTS.ADMIN.CREATE_ADMIN, data);
  }

  /**
   * Update admin role
   * PUT /api/admin/admins/:id/role
   */
  async updateAdminRole(id: string, role: string): Promise<ApiResponse<AdminUser>> {
    return apiService.put(`${API_ENDPOINTS.ADMIN.UPDATE_ADMIN_ROLE}/${id}/role`, { role });
  }

  /**
   * Get all system configs
   * GET /api/admin/config
   */
  async getAllConfigs(): Promise<ApiResponse<SystemConfig[]>> {
    return apiService.get(API_ENDPOINTS.ADMIN.CONFIG);
  }

  /**
   * Get system config by key
   * GET /api/admin/config/:key
   */
  async getConfigByKey(key: string): Promise<ApiResponse<SystemConfig>> {
    return apiService.get(`${API_ENDPOINTS.ADMIN.CONFIG_BY_KEY}/${key}`);
  }

  /**
   * Update system config
   * PUT /api/admin/config/:key
   */
  async updateConfig(key: string, data: Partial<SystemConfig>): Promise<ApiResponse<SystemConfig>> {
    return apiService.put(`${API_ENDPOINTS.ADMIN.CONFIG_BY_KEY}/${key}`, data);
  }

  /**
   * Get all content reports
   * GET /api/admin/reports
   */
  async getReports(filters?: ReportFilters): Promise<ApiResponse<ContentReport[]>> {
    const params: Record<string, any> = {};
    if (filters?.reportStatus) params.reportStatus = filters.reportStatus;
    if (filters?.resourceType) params.resourceType = filters.resourceType;
    if (filters?.priority) params.priority = filters.priority;
    if (filters?.assignedTo !== undefined) params.assignedTo = filters.assignedTo;
    if (filters?.limit) params.limit = filters.limit.toString();
    if (filters?.offset) params.offset = filters.offset.toString();

    return apiService.get(API_ENDPOINTS.ADMIN.REPORTS, params);
  }

  /**
   * Get content report by ID
   * GET /api/admin/reports/:id
   */
  async getReportById(id: string): Promise<ApiResponse<ContentReport>> {
    return apiService.get(`${API_ENDPOINTS.ADMIN.REPORT_BY_ID}/${id}`);
  }

  /**
   * Update report status
   * PUT /api/admin/reports/:id/status
   */
  async updateReportStatus(id: string, status: string, reviewNotes?: string): Promise<ApiResponse<ContentReport>> {
    return apiService.put(`${API_ENDPOINTS.ADMIN.UPDATE_REPORT_STATUS}/${id}/status`, { status, reviewNotes });
  }

  /**
   * Assign report to admin
   * PUT /api/admin/reports/:id/assign
   */
  async assignReport(id: string): Promise<ApiResponse<ContentReport>> {
    return apiService.put(`${API_ENDPOINTS.ADMIN.ASSIGN_REPORT}/${id}/assign`);
  }

  /**
   * Get user warnings
   * GET /api/admin/users/:userId/warnings
   */
  async getUserWarnings(userId: string): Promise<ApiResponse<UserWarning[]>> {
    return apiService.get(`${API_ENDPOINTS.ADMIN.USER_WARNINGS}/${userId}/warnings`);
  }

  /**
   * Create warning
   * POST /api/admin/users/:userId/warn
   */
  async createWarning(userId: string, data: {
    warningType: string;
    warningReason: string;
    warningDescription?: string;
    severity?: string;
    expiresAt?: Date;
    relatedReportId?: string;
  }): Promise<ApiResponse<UserWarning>> {
    return apiService.post(`${API_ENDPOINTS.ADMIN.CREATE_WARNING}/${userId}/warn`, data);
  }

  /**
   * Suspend user
   * POST /api/admin/users/:userId/suspend
   */
  async suspendUser(userId: string, reason: string): Promise<ApiResponse<void>> {
    return apiService.post(`${API_ENDPOINTS.ADMIN.SUSPEND_USER}/${userId}/suspend`, { reason });
  }

  /**
   * Ban user
   * POST /api/admin/users/:userId/ban
   */
  async banUser(userId: string, reason: string, expiresAt?: Date): Promise<ApiResponse<void>> {
    return apiService.post(`${API_ENDPOINTS.ADMIN.BAN_USER}/${userId}/ban`, { reason, expiresAt });
  }
}

export const adminService = new AdminService();
