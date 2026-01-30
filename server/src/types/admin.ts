/**
 * Types for admin panel system
 * Following code.sql schema exactly
 */

// ============================================================================
// Database Row Types (snake_case)
// ============================================================================

export interface AdminUserRow {
  id: string;
  user_id: string;
  admin_role: string;
  permissions: any | null; // JSONB
  is_active: boolean;
  last_login_at: Date | null;
  created_by: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface SystemConfigRow {
  id: string;
  config_key: string;
  config_value: string | null;
  config_type: string;
  config_category: string | null;
  description: string | null;
  is_public: boolean;
  updated_by: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface ContentReportRow {
  id: string;
  reported_by_user_id: string;
  resource_type: string;
  resource_id: string;
  report_reason: string;
  report_description: string | null;
  report_status: string;
  priority: string;
  assigned_to: string | null;
  reviewed_by: string | null;
  review_notes: string | null;
  resolution_action: string | null;
  resolved_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface UserWarningRow {
  id: string;
  user_id: string;
  warning_type: string;
  warning_reason: string;
  warning_description: string | null;
  severity: string;
  issued_by: string;
  expires_at: Date | null;
  is_active: boolean;
  related_report_id: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface AdminActionRow {
  id: string;
  admin_id: string;
  action_type: string;
  resource_type: string | null;
  resource_id: string | null;
  action_description: string | null;
  action_data: any | null; // JSONB
  ip_address: string | null;
  user_agent: string | null;
  created_at: Date;
}

export interface ProblemReviewQueueRow {
  id: string;
  problem_id: string;
  submitted_by: string;
  review_status: string;
  reviewed_by: string | null;
  review_notes: string | null;
  rejection_reason: string | null;
  reviewed_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface SystemMonitoringRow {
  id: string;
  metric_name: string;
  metric_value: number;
  metric_unit: string | null;
  metric_category: string;
  recorded_at: Date;
  metadata: any | null; // JSONB
}

// ============================================================================
// Application Types (camelCase)
// ============================================================================

export type AdminRole = 'super_admin' | 'admin' | 'moderator' | 'support' | 'content_manager';

export interface AdminUser {
  id: string;
  userId: string;
  adminRole: AdminRole;
  permissions: any | null; // JSONB
  isActive: boolean;
  lastLoginAt: Date | null;
  createdBy: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface SystemConfig {
  id: string;
  configKey: string;
  configValue: string | null;
  configType: 'string' | 'integer' | 'boolean' | 'json' | 'array';
  configCategory: string | null;
  description: string | null;
  isPublic: boolean;
  updatedBy: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export type ResourceType = 'discussion' | 'comment' | 'submission' | 'problem' | 'user_profile';
export type ReportReason = 'spam' | 'abuse' | 'inappropriate' | 'fake' | 'off_topic' | 'harassment' | 'copyright' | 'other';
export type ReportStatus = 'pending' | 'reviewing' | 'resolved' | 'dismissed' | 'false_positive';
export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type ResolutionAction = 'no_action' | 'deleted' | 'hidden' | 'warned' | 'banned' | 'suspended' | null;

export interface ContentReport {
  id: string;
  reportedByUserId: string;
  resourceType: ResourceType;
  resourceId: string;
  reportReason: ReportReason;
  reportDescription: string | null;
  reportStatus: ReportStatus;
  priority: Priority;
  assignedTo: string | null;
  reviewedBy: string | null;
  reviewNotes: string | null;
  resolutionAction: ResolutionAction;
  resolvedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type WarningType = 'warning' | 'strike' | 'ban' | 'suspension';
export type Severity = 'low' | 'medium' | 'high' | 'critical';

export interface UserWarning {
  id: string;
  userId: string;
  warningType: WarningType;
  warningReason: string;
  warningDescription: string | null;
  severity: Severity;
  issuedBy: string;
  expiresAt: Date | null;
  isActive: boolean;
  relatedReportId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface AdminAction {
  id: string;
  adminId: string;
  actionType: string;
  resourceType: string | null;
  resourceId: string | null;
  actionDescription: string | null;
  actionData: any | null; // JSONB
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: Date;
}

export type ReviewStatus = 'pending' | 'reviewing' | 'approved' | 'rejected' | 'needs_revision';

export interface ProblemReviewQueue {
  id: string;
  problemId: string;
  submittedBy: string;
  reviewStatus: ReviewStatus;
  reviewedBy: string | null;
  reviewNotes: string | null;
  rejectionReason: string | null;
  reviewedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface SystemMonitoring {
  id: string;
  metricName: string;
  metricValue: number;
  metricUnit: string | null;
  metricCategory: string;
  recordedAt: Date;
  metadata: any | null; // JSONB
}

// ============================================================================
// DTOs (Data Transfer Objects)
// ============================================================================

export interface CreateAdminUserData {
  userId: string;
  adminRole: AdminRole;
  permissions?: any | null;
}

export interface UpdateSystemConfigData {
  configValue?: string | null;
  configType?: 'string' | 'integer' | 'boolean' | 'json' | 'array';
  configCategory?: string | null;
  description?: string | null;
  isPublic?: boolean;
}

export interface ReportFilters {
  reportStatus?: ReportStatus;
  resourceType?: ResourceType;
  priority?: Priority;
  assignedTo?: string | null;
  limit?: number;
  offset?: number;
}

export interface CreateReportData {
  reportedByUserId: string;
  resourceType: ResourceType;
  resourceId: string;
  reportReason: ReportReason;
  reportDescription?: string | null;
  priority?: Priority;
}

export interface CreateWarningData {
  userId: string;
  warningType: WarningType;
  warningReason: string;
  warningDescription?: string | null;
  severity?: Severity;
  expiresAt?: Date | null;
  relatedReportId?: string | null;
}

export interface CreateAdminActionData {
  adminId: string;
  actionType: string;
  resourceType?: string | null;
  resourceId?: string | null;
  actionDescription?: string | null;
  actionData?: any | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}



