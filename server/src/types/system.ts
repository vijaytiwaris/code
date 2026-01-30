/**
 * Types for system features
 * Following code.sql schema exactly
 */

// ============================================================================
// Database Row Types (snake_case)
// ============================================================================

export interface VideoSolutionRow {
  id: string;
  problem_id: string;
  video_url: string;
  video_title: string | null;
  video_description: string | null;
  video_duration: number | null;
  video_quality: string | null;
  video_language: string;
  is_premium: boolean;
  views_count: number;
  created_by: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface SavedSearchRow {
  id: string;
  user_id: string;
  search_name: string | null;
  search_query: string;
  search_filters: any | null; // JSONB
  created_at: Date;
  updated_at: Date;
}

export interface ApiKeyRow {
  id: string;
  user_id: string;
  api_key: string;
  api_key_hash: string;
  key_name: string | null;
  permissions: any | null; // JSONB
  rate_limit_per_hour: number;
  is_active: boolean;
  last_used_at: Date | null;
  expires_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface AuditLogRow {
  id: string;
  user_id: string | null;
  action_type: string;
  resource_type: string | null;
  resource_id: string | null;
  action_description: string | null;
  ip_address: string | null;
  user_agent: string | null;
  request_data: any | null; // JSONB
  response_status: number | null;
  created_at: Date;
}

// ============================================================================
// Application Types (camelCase)
// ============================================================================

export interface VideoSolution {
  id: string;
  problemId: string;
  videoUrl: string;
  videoTitle: string | null;
  videoDescription: string | null;
  videoDuration: number | null; // seconds
  videoQuality: string | null;
  videoLanguage: string;
  isPremium: boolean;
  viewsCount: number;
  createdBy: string | null;
  createdAt: Date;
  updatedAt: Date;
  // Enhanced fields
  transcript?: string | null;
  chapters?: VideoChapter[] | null;
  availableQualities?: string[] | null;
  thumbnailUrl?: string | null;
  provider?: 'youtube' | 'vimeo' | 'custom' | null;
  providerVideoId?: string | null;
}

export interface VideoChapter {
  title: string;
  timestamp: number; // seconds
  description?: string;
}

export interface VideoProgress {
  userId: string;
  videoId: string;
  currentTime: number; // seconds
  watchedDuration: number; // seconds
  isCompleted: boolean;
  lastWatchedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface SavedSearch {
  id: string;
  userId: string;
  searchName: string | null;
  searchQuery: string;
  searchFilters: any | null; // JSONB
  createdAt: Date;
  updatedAt: Date;
}

export interface ApiKey {
  id: string;
  userId: string;
  apiKey: string; // Only returned on creation
  apiKeyHash: string;
  keyName: string | null;
  permissions: any | null; // JSONB
  rateLimitPerHour: number;
  isActive: boolean;
  lastUsedAt: Date | null;
  expiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuditLog {
  id: string;
  userId: string | null;
  actionType: string;
  resourceType: string | null;
  resourceId: string | null;
  actionDescription: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  requestData: any | null; // JSONB
  responseStatus: number | null;
  createdAt: Date;
}

// ============================================================================
// DTOs (Data Transfer Objects)
// ============================================================================

export interface CreateVideoSolutionData {
  problemId: string;
  videoUrl: string;
  videoTitle?: string | null;
  videoDescription?: string | null;
  videoDuration?: number | null;
  videoQuality?: string | null;
  videoLanguage?: string;
  isPremium?: boolean;
}

export interface UpdateVideoSolutionData {
  videoUrl?: string;
  videoTitle?: string | null;
  videoDescription?: string | null;
  videoDuration?: number | null;
  videoQuality?: string | null;
  videoLanguage?: string;
  isPremium?: boolean;
  transcript?: string | null;
  chapters?: VideoChapter[] | null;
}

export interface CreateSavedSearchData {
  userId: string;
  searchName?: string | null;
  searchQuery: string;
  searchFilters?: any | null;
}

export interface CreateApiKeyData {
  userId: string;
  keyName?: string | null;
  permissions?: any | null;
  rateLimitPerHour?: number;
  expiresAt?: Date | null;
}

export interface CreateAuditLogData {
  userId?: string | null;
  actionType: string;
  resourceType?: string | null;
  resourceId?: string | null;
  actionDescription?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  requestData?: any | null;
  responseStatus?: number | null;
}

