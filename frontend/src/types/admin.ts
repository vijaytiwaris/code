/**
 * Types for admin panel (frontend)
 * Matching backend types
 */

export type AdminRole = 'super_admin' | 'admin' | 'moderator' | 'support' | 'content_manager';

export interface AdminUser {
  id: string;
  userId: string;
  adminRole: AdminRole;
  permissions: any | null;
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

export interface AdminDashboardStats {
  totalUsers: number;
  activeUsers: number;
  totalProblems: number;
  pendingReports: number;
  pendingReviews: number;
}

export interface ReportFilters {
  reportStatus?: ReportStatus;
  resourceType?: ResourceType;
  priority?: Priority;
  assignedTo?: string | null;
  limit?: number;
  offset?: number;
}



