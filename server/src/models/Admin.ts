/**
 * Admin Model - Data Transformation Layer
 * 
 * Maps database rows to application objects and vice-versa
 */

import {
  AdminUser,
  AdminUserRow,
  SystemConfig,
  SystemConfigRow,
  ContentReport,
  ContentReportRow,
  UserWarning,
  UserWarningRow,
  AdminAction,
  AdminActionRow,
  ProblemReviewQueue,
  ProblemReviewQueueRow,
  SystemMonitoring,
  SystemMonitoringRow,
  CreateAdminUserData,
  UpdateSystemConfigData,
  CreateReportData,
  CreateWarningData,
  CreateAdminActionData,
} from '@/types/admin';

// ============================================================================
// Admin User Mappers
// ============================================================================

export function mapAdminUserRowToAdminUser(row: AdminUserRow): AdminUser {
  return {
    id: row.id,
    userId: row.user_id,
    adminRole: row.admin_role as any,
    permissions: row.permissions,
    isActive: row.is_active,
    lastLoginAt: row.last_login_at,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapCreateAdminUserDataToRow(data: CreateAdminUserData, createdBy: string | null): Partial<AdminUserRow> {
  return {
    user_id: data.userId,
    admin_role: data.adminRole,
    permissions: data.permissions || null,
    is_active: true,
    created_by: createdBy,
  };
}

// ============================================================================
// System Config Mappers
// ============================================================================

export function mapSystemConfigRowToSystemConfig(row: SystemConfigRow): SystemConfig {
  return {
    id: row.id,
    configKey: row.config_key,
    configValue: row.config_value,
    configType: row.config_type as any,
    configCategory: row.config_category,
    description: row.description,
    isPublic: row.is_public,
    updatedBy: row.updated_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapUpdateSystemConfigDataToRow(data: UpdateSystemConfigData): Partial<SystemConfigRow> {
  const row: Partial<SystemConfigRow> = {};

  if (data.configValue !== undefined) row.config_value = data.configValue;
  if (data.configType !== undefined) row.config_type = data.configType;
  if (data.configCategory !== undefined) row.config_category = data.configCategory;
  if (data.description !== undefined) row.description = data.description;
  if (data.isPublic !== undefined) row.is_public = data.isPublic;

  return row;
}

// ============================================================================
// Content Report Mappers
// ============================================================================

export function mapContentReportRowToContentReport(row: ContentReportRow): ContentReport {
  return {
    id: row.id,
    reportedByUserId: row.reported_by_user_id,
    resourceType: row.resource_type as any,
    resourceId: row.resource_id,
    reportReason: row.report_reason as any,
    reportDescription: row.report_description,
    reportStatus: row.report_status as any,
    priority: row.priority as any,
    assignedTo: row.assigned_to,
    reviewedBy: row.reviewed_by,
    reviewNotes: row.review_notes,
    resolutionAction: row.resolution_action as any,
    resolvedAt: row.resolved_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapCreateReportDataToRow(data: CreateReportData): Partial<ContentReportRow> {
  return {
    reported_by_user_id: data.reportedByUserId,
    resource_type: data.resourceType,
    resource_id: data.resourceId,
    report_reason: data.reportReason,
    report_description: data.reportDescription || null,
    report_status: 'pending',
    priority: data.priority || 'medium',
  };
}

// ============================================================================
// User Warning Mappers
// ============================================================================

export function mapUserWarningRowToUserWarning(row: UserWarningRow): UserWarning {
  return {
    id: row.id,
    userId: row.user_id,
    warningType: row.warning_type as any,
    warningReason: row.warning_reason,
    warningDescription: row.warning_description,
    severity: row.severity as any,
    issuedBy: row.issued_by,
    expiresAt: row.expires_at,
    isActive: row.is_active,
    relatedReportId: row.related_report_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapCreateWarningDataToRow(data: CreateWarningData): Partial<UserWarningRow> {
  return {
    user_id: data.userId,
    warning_type: data.warningType,
    warning_reason: data.warningReason,
    warning_description: data.warningDescription || null,
    severity: data.severity || 'medium',
    expires_at: data.expiresAt || null,
    related_report_id: data.relatedReportId || null,
    is_active: true,
  };
}

// ============================================================================
// Admin Action Mappers
// ============================================================================

export function mapAdminActionRowToAdminAction(row: AdminActionRow): AdminAction {
  return {
    id: row.id,
    adminId: row.admin_id,
    actionType: row.action_type,
    resourceType: row.resource_type,
    resourceId: row.resource_id,
    actionDescription: row.action_description,
    actionData: row.action_data,
    ipAddress: row.ip_address,
    userAgent: row.user_agent,
    createdAt: row.created_at,
  };
}

export function mapCreateAdminActionDataToRow(data: CreateAdminActionData): Partial<AdminActionRow> {
  return {
    admin_id: data.adminId,
    action_type: data.actionType,
    resource_type: data.resourceType || null,
    resource_id: data.resourceId || null,
    action_description: data.actionDescription || null,
    action_data: data.actionData || null,
    ip_address: data.ipAddress || null,
    user_agent: data.userAgent || null,
  };
}

// ============================================================================
// Problem Review Queue Mappers
// ============================================================================

export function mapProblemReviewQueueRowToProblemReviewQueue(row: ProblemReviewQueueRow): ProblemReviewQueue {
  return {
    id: row.id,
    problemId: row.problem_id,
    submittedBy: row.submitted_by,
    reviewStatus: row.review_status as any,
    reviewedBy: row.reviewed_by,
    reviewNotes: row.review_notes,
    rejectionReason: row.rejection_reason,
    reviewedAt: row.reviewed_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// ============================================================================
// System Monitoring Mappers
// ============================================================================

export function mapSystemMonitoringRowToSystemMonitoring(row: SystemMonitoringRow): SystemMonitoring {
  return {
    id: row.id,
    metricName: row.metric_name,
    metricValue: row.metric_value,
    metricUnit: row.metric_unit,
    metricCategory: row.metric_category,
    recordedAt: row.recorded_at,
    metadata: row.metadata,
  };
}



