/**
 * Types for contests schema
 * Following code.sql schema exactly
 */

// ============================================================================
// Contest Status and Type Types
// ============================================================================

export type ContestStatus = 'upcoming' | 'live' | 'ended' | 'cancelled';
export type ContestType = 'weekly' | 'biweekly' | 'special' | 'practice';
export type LeaderboardType = 'ICPC' | 'IOI';
export type AccessType = 'public' | 'private' | 'invite_only';
export type RegistrationStatus = 'registered' | 'started' | 'completed' | 'disqualified';
export type AnnouncementType = 'general' | 'rule_change' | 'problem_update' | 'time_extension' | 'prize_update';

// ============================================================================
// Contest Types
// ============================================================================

export interface ContestRow {
  id: string;
  contest_name: string;
  contest_slug: string;
  contest_description: string | null;
  start_date: Date;
  end_date: Date;
  duration_minutes: number;
  contest_type: string;
  contest_status: string;
  registration_required: boolean;
  registration_deadline: Date | null;
  max_participants: number | null;
  contest_rules: string | null;
  prizes_info: string | null;
  leaderboard_type: string;
  penalty_per_wrong_submission: number;
  is_public: boolean;
  access_type: string;
  created_by: string | null;
  created_at: Date;
  updated_at: Date;
}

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

export interface CreateContestData {
  contestName: string;
  contestSlug?: string;
  contestDescription?: string;
  startDate: Date;
  endDate: Date;
  durationMinutes: number;
  contestType?: ContestType;
  contestStatus?: ContestStatus;
  registrationRequired?: boolean;
  registrationDeadline?: Date;
  maxParticipants?: number;
  contestRules?: string;
  prizesInfo?: string;
  leaderboardType?: LeaderboardType;
  penaltyPerWrongSubmission?: number;
  isPublic?: boolean;
  accessType?: AccessType;
  createdBy?: string;
}

export interface UpdateContestData {
  contestName?: string;
  contestSlug?: string;
  contestDescription?: string;
  startDate?: Date;
  endDate?: Date;
  durationMinutes?: number;
  contestType?: ContestType;
  contestStatus?: ContestStatus;
  registrationRequired?: boolean;
  registrationDeadline?: Date;
  maxParticipants?: number;
  contestRules?: string;
  prizesInfo?: string;
  leaderboardType?: LeaderboardType;
  penaltyPerWrongSubmission?: number;
  isPublic?: boolean;
  accessType?: AccessType;
}

export interface ContestFilters {
  status?: ContestStatus;
  type?: ContestType;
  accessType?: AccessType;
  isPublic?: boolean;
  page?: number;
  limit?: number;
}

// ============================================================================
// Contest Problem Types
// ============================================================================

export interface ContestProblemRow {
  id: string;
  contest_id: string;
  problem_id: string;
  problem_order: number;
  problem_points: number;
  unlock_time: Date | null;
  is_visible: boolean;
  created_at: Date;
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

export interface CreateContestProblemData {
  contestId: string;
  problemId: string;
  problemOrder: number;
  problemPoints?: number;
  unlockTime?: Date;
  isVisible?: boolean;
}

// ============================================================================
// Contest Participant Types
// ============================================================================

export interface ContestParticipantRow {
  id: string;
  contest_id: string;
  user_id: string;
  registration_status: string;
  registered_at: Date;
  started_at: Date | null;
  completed_at: Date | null;
  total_score: number;
  total_penalty: number;
  problems_solved: number;
  rank: number | null;
  created_at: Date;
  updated_at: Date;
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

export interface CreateContestParticipantData {
  contestId: string;
  userId: string;
  registrationStatus?: RegistrationStatus;
}

export interface UpdateParticipantScoreData {
  totalScore?: number;
  totalPenalty?: number;
  problemsSolved?: number;
  rank?: number;
  registrationStatus?: RegistrationStatus;
  startedAt?: Date;
  completedAt?: Date;
}

// ============================================================================
// Contest Submission Types
// ============================================================================

export interface ContestSubmissionRow {
  id: string;
  contest_id: string;
  participant_id: string;
  problem_id: string;
  submission_id: string;
  submission_time: Date;
  minutes_from_start: number | null;
  is_accepted: boolean;
  penalty_minutes: number;
  points_earned: number;
  created_at: Date;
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

export interface CreateContestSubmissionData {
  contestId: string;
  participantId: string;
  problemId: string;
  submissionId: string;
  submissionTime: Date;
  minutesFromStart?: number;
  isAccepted: boolean;
  penaltyMinutes?: number;
  pointsEarned?: number;
}

// ============================================================================
// Contest Announcement Types
// ============================================================================

export interface ContestAnnouncementRow {
  id: string;
  contest_id: string;
  announcement_title: string;
  announcement_content: string;
  announcement_type: string;
  is_important: boolean;
  is_pinned: boolean;
  created_by: string | null;
  created_at: Date;
  updated_at: Date;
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

export interface CreateContestAnnouncementData {
  contestId: string;
  announcementTitle: string;
  announcementContent: string;
  announcementType?: AnnouncementType;
  isImportant?: boolean;
  isPinned?: boolean;
  createdBy?: string;
}



