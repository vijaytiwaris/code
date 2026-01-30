/**
 * Social Model - Data Transformation Layer
 * 
 * Maps database rows to application objects and vice-versa
 */

import {
  UserFriend,
  UserFriendRow,
  UserTeam,
  UserTeamRow,
  UserTeamMember,
  UserTeamMemberRow,
  CreateTeamData,
  UpdateTeamData,
} from '@/types/social';

// ============================================================================
// User Friend Mappers
// ============================================================================

export function mapUserFriendRowToUserFriend(row: UserFriendRow): UserFriend {
  return {
    id: row.id,
    userId: row.user_id,
    friendId: row.friend_id,
    status: row.status as any,
    requestedAt: row.requested_at,
    acceptedAt: row.accepted_at,
    blockedAt: row.blocked_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// ============================================================================
// User Team Mappers
// ============================================================================

export function mapUserTeamRowToUserTeam(row: UserTeamRow): UserTeam {
  return {
    id: row.id,
    teamName: row.team_name,
    teamDescription: row.team_description,
    teamType: row.team_type as any,
    createdBy: row.created_by,
    isPublic: row.is_public,
    maxMembers: row.max_members,
    currentMembers: row.current_members,
    teamCode: row.team_code,
    status: row.status as any,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapCreateTeamDataToRow(data: CreateTeamData, createdBy: string): Partial<UserTeamRow> {
  return {
    team_name: data.teamName,
    team_description: data.teamDescription || null,
    team_type: data.teamType || 'study_group',
    created_by: createdBy,
    is_public: data.isPublic !== undefined ? data.isPublic : false,
    max_members: data.maxMembers || 10,
    current_members: 1, // Creator is first member
    team_code: data.teamCode || null,
    status: data.status || 'active',
  };
}

export function mapUpdateTeamDataToRow(data: UpdateTeamData): Partial<UserTeamRow> {
  const row: Partial<UserTeamRow> = {};

  if (data.teamName !== undefined) row.team_name = data.teamName;
  if (data.teamDescription !== undefined) row.team_description = data.teamDescription;
  if (data.teamType !== undefined) row.team_type = data.teamType;
  if (data.isPublic !== undefined) row.is_public = data.isPublic;
  if (data.maxMembers !== undefined) row.max_members = data.maxMembers;
  if (data.teamCode !== undefined) row.team_code = data.teamCode;
  if (data.status !== undefined) row.status = data.status;

  return row;
}

// ============================================================================
// User Team Member Mappers
// ============================================================================

export function mapUserTeamMemberRowToUserTeamMember(row: UserTeamMemberRow): UserTeamMember {
  return {
    id: row.id,
    teamId: row.team_id,
    userId: row.user_id,
    role: row.role as any,
    joinedAt: row.joined_at,
    leftAt: row.left_at,
    status: row.status as any,
    createdAt: row.created_at,
  };
}



