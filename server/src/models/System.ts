/**
 * System Model - Data Transformation Layer
 * 
 * Maps database rows to application objects and vice-versa
 */

import {
  VideoSolution,
  VideoSolutionRow,
  SavedSearch,
  SavedSearchRow,
  ApiKey,
  ApiKeyRow,
  AuditLog,
  AuditLogRow,
  CreateVideoSolutionData,
  UpdateVideoSolutionData,
  CreateSavedSearchData,
  CreateApiKeyData,
  CreateAuditLogData,
} from '@/types/system';

// ============================================================================
// Video Solution Mappers
// ============================================================================

export function mapVideoSolutionRowToVideoSolution(row: VideoSolutionRow & { transcript?: string; chapters?: any; available_qualities?: string[]; thumbnail_url?: string; provider?: string; provider_video_id?: string }): VideoSolution {
  return {
    id: row.id,
    problemId: row.problem_id,
    videoUrl: row.video_url,
    videoTitle: row.video_title,
    videoDescription: row.video_description,
    videoDuration: row.video_duration,
    videoQuality: row.video_quality,
    videoLanguage: row.video_language,
    isPremium: row.is_premium,
    viewsCount: row.views_count,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    transcript: (row as any).transcript || null,
    chapters: (row as any).chapters ? (typeof (row as any).chapters === 'string' ? JSON.parse((row as any).chapters) : (row as any).chapters) : null,
    availableQualities: (row as any).available_qualities ? (typeof (row as any).available_qualities === 'string' ? JSON.parse((row as any).available_qualities) : (row as any).available_qualities) : null,
    thumbnailUrl: (row as any).thumbnail_url || null,
    provider: ((row as any).provider as 'youtube' | 'vimeo' | 'custom') || null,
    providerVideoId: (row as any).provider_video_id || null,
  };
}

export function mapCreateVideoSolutionDataToRow(data: CreateVideoSolutionData, createdBy: string | null): Partial<VideoSolutionRow> {
  return {
    problem_id: data.problemId,
    video_url: data.videoUrl,
    video_title: data.videoTitle || null,
    video_description: data.videoDescription || null,
    video_duration: data.videoDuration || null,
    video_quality: data.videoQuality || null,
    video_language: data.videoLanguage || 'en',
    is_premium: data.isPremium !== undefined ? data.isPremium : true,
    views_count: 0,
    created_by: createdBy,
  };
}

export function mapUpdateVideoSolutionDataToRow(data: UpdateVideoSolutionData): Partial<VideoSolutionRow> {
  const row: Partial<VideoSolutionRow> = {};

  if (data.videoUrl !== undefined) row.video_url = data.videoUrl;
  if (data.videoTitle !== undefined) row.video_title = data.videoTitle;
  if (data.videoDescription !== undefined) row.video_description = data.videoDescription;
  if (data.videoDuration !== undefined) row.video_duration = data.videoDuration;
  if (data.videoQuality !== undefined) row.video_quality = data.videoQuality;
  if (data.videoLanguage !== undefined) row.video_language = data.videoLanguage;
  if (data.isPremium !== undefined) row.is_premium = data.isPremium;

  return row;
}

// ============================================================================
// Saved Search Mappers
// ============================================================================

export function mapSavedSearchRowToSavedSearch(row: SavedSearchRow): SavedSearch {
  return {
    id: row.id,
    userId: row.user_id,
    searchName: row.search_name,
    searchQuery: row.search_query,
    searchFilters: row.search_filters,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapCreateSavedSearchDataToRow(data: CreateSavedSearchData): Partial<SavedSearchRow> {
  return {
    user_id: data.userId,
    search_name: data.searchName || null,
    search_query: data.searchQuery,
    search_filters: data.searchFilters || null,
  };
}

// ============================================================================
// API Key Mappers
// ============================================================================

export function mapApiKeyRowToApiKey(row: ApiKeyRow, includeKey: boolean = false): ApiKey {
  return {
    id: row.id,
    userId: row.user_id,
    apiKey: includeKey ? row.api_key : '', // Only include on creation
    apiKeyHash: row.api_key_hash,
    keyName: row.key_name,
    permissions: row.permissions,
    rateLimitPerHour: row.rate_limit_per_hour,
    isActive: row.is_active,
    lastUsedAt: row.last_used_at,
    expiresAt: row.expires_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapCreateApiKeyDataToRow(data: CreateApiKeyData, apiKey: string, apiKeyHash: string): Partial<ApiKeyRow> {
  return {
    user_id: data.userId,
    api_key: apiKey,
    api_key_hash: apiKeyHash,
    key_name: data.keyName || null,
    permissions: data.permissions || null,
    rate_limit_per_hour: data.rateLimitPerHour || 1000,
    is_active: true,
    expires_at: data.expiresAt || null,
  };
}

// ============================================================================
// Audit Log Mappers
// ============================================================================

export function mapAuditLogRowToAuditLog(row: AuditLogRow): AuditLog {
  return {
    id: row.id,
    userId: row.user_id,
    actionType: row.action_type,
    resourceType: row.resource_type,
    resourceId: row.resource_id,
    actionDescription: row.action_description,
    ipAddress: row.ip_address,
    userAgent: row.user_agent,
    requestData: row.request_data,
    responseStatus: row.response_status,
    createdAt: row.created_at,
  };
}

export function mapCreateAuditLogDataToRow(data: CreateAuditLogData): Partial<AuditLogRow> {
  return {
    user_id: data.userId || null,
    action_type: data.actionType,
    resource_type: data.resourceType || null,
    resource_id: data.resourceId || null,
    action_description: data.actionDescription || null,
    ip_address: data.ipAddress || null,
    user_agent: data.userAgent || null,
    request_data: data.requestData || null,
    response_status: data.responseStatus || null,
  };
}

