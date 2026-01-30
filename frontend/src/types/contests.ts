/**
 * Contests related types
 * Matching backend types from server/src/types/contests.ts
 */

export type ContestStatus = 'upcoming' | 'live' | 'ended' | 'cancelled';
export type ContestType = 'weekly' | 'biweekly' | 'special' | 'practice';
export type LeaderboardType = 'ICPC' | 'IOI';
export type AccessType = 'public' | 'private' | 'invite_only';
export type RegistrationStatus = 'registered' | 'started' | 'completed' | 'disqualified';
export type AnnouncementType = 'general' | 'rule_change' | 'problem_update' | 'time_extension' | 'prize_update';

export interface Contest {
  id: string;
  contestName: string;
  contestSlug: string;
  contestDescription?: string;
  startDate: Date;
  endDate: Date;
  durationMinutes: number;
  contestType: ContestType;
  contestStatus: ContestStatus;
  registrationRequired: boolean;
  registrationDeadline?: Date;
  maxParticipants?: number;
  contestRules?: string;
  prizesInfo?: string;
  leaderboardType: LeaderboardType;
  penaltyPerWrongSubmission: number;
  isPublic: boolean;
  accessType: AccessType;
  createdBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ContestProblem {
  id: string;
  contestId: string;
  problemId: string;
  problemOrder: number;
  problemPoints: number;
  unlockTime?: Date;
  isVisible: boolean;
  createdAt: Date;
}

export interface ContestParticipant {
  id: string;
  contestId: string;
  userId: string;
  registrationStatus: RegistrationStatus;
  registeredAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  totalScore: number;
  totalPenalty: number; // minutes
  problemsSolved: number;
  rank?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ContestSubmission {
  id: string;
  contestId: string;
  participantId: string;
  problemId: string;
  submissionId: string;
  submissionTime: Date;
  minutesFromStart?: number;
  isAccepted: boolean;
  penaltyMinutes: number;
  pointsEarned: number;
  createdAt: Date;
}

export interface ContestAnnouncement {
  id: string;
  contestId: string;
  announcementTitle: string;
  announcementContent: string;
  announcementType: AnnouncementType;
  isImportant: boolean;
  isPinned: boolean;
  createdBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ContestFilters {
  status?: ContestStatus;
  type?: ContestType;
  accessType?: AccessType;
  isPublic?: boolean;
  page?: number;
  limit?: number;
}



