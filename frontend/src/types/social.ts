/**
 * Types for social features
 * Matching backend types
 */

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
  requestedAt: string;
  acceptedAt: string | null;
  blockedAt: string | null;
  createdAt: string;
  updatedAt: string;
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
  createdAt: string;
  updatedAt: string;
}

export interface UserTeamMember {
  id: string;
  teamId: string;
  userId: string;
  role: TeamMemberRole;
  joinedAt: string;
  leftAt: string | null;
  status: TeamMemberStatus;
  createdAt: string;
}

export interface CreateTeamData {
  teamName: string;
  teamDescription?: string | null;
  teamType?: TeamType;
  isPublic?: boolean;
  maxMembers?: number;
  teamCode?: string | null;
}



