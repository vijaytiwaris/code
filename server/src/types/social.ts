/**
 * Types for social features
 * Following code.sql schema exactly
 */

// ============================================================================
// Database Row Types (snake_case)
// ============================================================================

export interface UserFriendRow {
  id: string;
  user_id: string;
  friend_id: string;
  status: string;
  requested_at: Date;
  accepted_at: Date | null;
  blocked_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface UserTeamRow {
  id: string;
  team_name: string;
  team_description: string | null;
  team_type: string;
  created_by: string;
  is_public: boolean;
  max_members: number;
  current_members: number;
  team_code: string | null;
  status: string;
  created_at: Date;
  updated_at: Date;
}

export interface UserTeamMemberRow {
  id: string;
  team_id: string;
  user_id: string;
  role: string;
  joined_at: Date;
  left_at: Date | null;
  status: string;
  created_at: Date;
}

// ============================================================================
// Application Types (camelCase)
// ============================================================================

export type FriendshipStatus = 'pending' | 'accepted' | 'blocked' | 'rejected';
export type TeamStatus = 'active' | 'archived' | 'deleted';
export type TeamType = 'study_group' | 'competition_team' | 'project_team';
export type TeamMemberRole = 'owner' | 'admin' | 'member';
export type TeamMemberStatus = 'active' | 'left' | 'removed';

export interface UserFriend {
  id: string;
  userId: string;
  friendId: string;
  status: FriendshipStatus;
  requestedAt: Date;
  acceptedAt: Date | null;
  blockedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserTeam {
  id: string;
  teamName: string;
  teamDescription: string | null;
  teamType: TeamType;
  createdBy: string;
  isPublic: boolean;
  maxMembers: number;
  currentMembers: number;
  teamCode: string | null;
  status: TeamStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserTeamMember {
  id: string;
  teamId: string;
  userId: string;
  role: TeamMemberRole;
  joinedAt: Date;
  leftAt: Date | null;
  status: TeamMemberStatus;
  createdAt: Date;
}

// ============================================================================
// DTOs (Data Transfer Objects)
// ============================================================================

export interface CreateTeamData {
  teamName: string;
  teamDescription?: string | null;
  teamType?: TeamType;
  isPublic?: boolean;
  maxMembers?: number;
  teamCode?: string | null;
  status?: TeamStatus;
}

export interface UpdateTeamData {
  teamName?: string;
  teamDescription?: string | null;
  teamType?: TeamType;
  isPublic?: boolean;
  maxMembers?: number;
  teamCode?: string | null;
  status?: TeamStatus;
}

