/**
 * Contest Model Layer
 * 
 * Transformation functions for contests schema tables:
 * - contests
 * - contest_problems
 * - contest_participants
 * - contest_submissions
 * - contest_announcements
 * 
 * Converts: Database Row (snake_case) ↔ Application Type (camelCase)
 */

import {
  ContestRow,
  Contest,
  ContestProblemRow,
  ContestProblem,
  ContestParticipantRow,
  ContestParticipant,
  ContestSubmissionRow,
  ContestSubmission,
  ContestAnnouncementRow,
  ContestAnnouncement,
  CreateContestData,
  UpdateContestData,
  CreateContestProblemData,
  CreateContestParticipantData,
  CreateContestSubmissionData,
  CreateContestAnnouncementData,
} from '@/types/contests';

// ============================================================================
// Contest Mappers
// ============================================================================

export const mapContestRowToContest = (row: ContestRow): Contest => {
  return {
    id: row.id,
    contestName: row.contest_name,
    contestSlug: row.contest_slug,
    contestDescription: row.contest_description || undefined,
    startDate: row.start_date,
    endDate: row.end_date,
    durationMinutes: row.duration_minutes,
    contestType: row.contest_type as any,
    contestStatus: row.contest_status as any,
    registrationRequired: row.registration_required,
    registrationDeadline: row.registration_deadline || undefined,
    maxParticipants: row.max_participants || undefined,
    contestRules: row.contest_rules || undefined,
    prizesInfo: row.prizes_info || undefined,
    leaderboardType: row.leaderboard_type as any,
    penaltyPerWrongSubmission: row.penalty_per_wrong_submission,
    isPublic: row.is_public,
    accessType: row.access_type as any,
    createdBy: row.created_by || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

export const mapCreateContestDataToRow = (data: CreateContestData): Omit<ContestRow, 'id' | 'created_at' | 'updated_at'> => {
  return {
    contest_name: data.contestName,
    contest_slug: data.contestSlug || generateSlug(data.contestName),
    contest_description: data.contestDescription || null,
    start_date: data.startDate,
    end_date: data.endDate,
    duration_minutes: data.durationMinutes,
    contest_type: data.contestType || 'weekly',
    contest_status: data.contestStatus || 'upcoming',
    registration_required: data.registrationRequired !== undefined ? data.registrationRequired : true,
    registration_deadline: data.registrationDeadline || null,
    max_participants: data.maxParticipants || null,
    contest_rules: data.contestRules || null,
    prizes_info: data.prizesInfo || null,
    leaderboard_type: data.leaderboardType || 'ICPC',
    penalty_per_wrong_submission: data.penaltyPerWrongSubmission || 20,
    is_public: data.isPublic !== undefined ? data.isPublic : true,
    access_type: data.accessType || 'public',
    created_by: data.createdBy || null,
  };
};

export const mapUpdateContestDataToRow = (data: UpdateContestData): Partial<ContestRow> => {
  const row: Partial<ContestRow> = {};
  
  if (data.contestName !== undefined) row.contest_name = data.contestName;
  if (data.contestSlug !== undefined) row.contest_slug = data.contestSlug;
  if (data.contestDescription !== undefined) row.contest_description = data.contestDescription || null;
  if (data.startDate !== undefined) row.start_date = data.startDate;
  if (data.endDate !== undefined) row.end_date = data.endDate;
  if (data.durationMinutes !== undefined) row.duration_minutes = data.durationMinutes;
  if (data.contestType !== undefined) row.contest_type = data.contestType;
  if (data.contestStatus !== undefined) row.contest_status = data.contestStatus;
  if (data.registrationRequired !== undefined) row.registration_required = data.registrationRequired;
  if (data.registrationDeadline !== undefined) row.registration_deadline = data.registrationDeadline || null;
  if (data.maxParticipants !== undefined) row.max_participants = data.maxParticipants || null;
  if (data.contestRules !== undefined) row.contest_rules = data.contestRules || null;
  if (data.prizesInfo !== undefined) row.prizes_info = data.prizesInfo || null;
  if (data.leaderboardType !== undefined) row.leaderboard_type = data.leaderboardType;
  if (data.penaltyPerWrongSubmission !== undefined) row.penalty_per_wrong_submission = data.penaltyPerWrongSubmission;
  if (data.isPublic !== undefined) row.is_public = data.isPublic;
  if (data.accessType !== undefined) row.access_type = data.accessType;
  
  return row;
};

// ============================================================================
// Contest Problem Mappers
// ============================================================================

export const mapContestProblemRowToContestProblem = (row: ContestProblemRow): ContestProblem => {
  return {
    id: row.id,
    contestId: row.contest_id,
    problemId: row.problem_id,
    problemOrder: row.problem_order,
    problemPoints: row.problem_points,
    unlockTime: row.unlock_time || undefined,
    isVisible: row.is_visible,
    createdAt: row.created_at,
  };
};

export const mapCreateContestProblemDataToRow = (data: CreateContestProblemData): Omit<ContestProblemRow, 'id' | 'created_at'> => {
  return {
    contest_id: data.contestId,
    problem_id: data.problemId,
    problem_order: data.problemOrder,
    problem_points: data.problemPoints || 100,
    unlock_time: data.unlockTime || null,
    is_visible: data.isVisible !== undefined ? data.isVisible : true,
  };
};

// ============================================================================
// Contest Participant Mappers
// ============================================================================

export const mapContestParticipantRowToContestParticipant = (row: ContestParticipantRow): ContestParticipant => {
  return {
    id: row.id,
    contestId: row.contest_id,
    userId: row.user_id,
    registrationStatus: row.registration_status as any,
    registeredAt: row.registered_at,
    startedAt: row.started_at || undefined,
    completedAt: row.completed_at || undefined,
    totalScore: row.total_score,
    totalPenalty: row.total_penalty,
    problemsSolved: row.problems_solved,
    rank: row.rank || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

export const mapCreateContestParticipantDataToRow = (data: CreateContestParticipantData): Omit<ContestParticipantRow, 'id' | 'created_at' | 'updated_at'> => {
  return {
    contest_id: data.contestId,
    user_id: data.userId,
    registration_status: data.registrationStatus || 'registered',
    registered_at: new Date(),
    started_at: null,
    completed_at: null,
    total_score: 0,
    total_penalty: 0,
    problems_solved: 0,
    rank: null,
  };
};

// ============================================================================
// Contest Submission Mappers
// ============================================================================

export const mapContestSubmissionRowToContestSubmission = (row: ContestSubmissionRow): ContestSubmission => {
  return {
    id: row.id,
    contestId: row.contest_id,
    participantId: row.participant_id,
    problemId: row.problem_id,
    submissionId: row.submission_id,
    submissionTime: row.submission_time,
    minutesFromStart: row.minutes_from_start || undefined,
    isAccepted: row.is_accepted,
    penaltyMinutes: row.penalty_minutes,
    pointsEarned: row.points_earned,
    createdAt: row.created_at,
  };
};

export const mapCreateContestSubmissionDataToRow = (data: CreateContestSubmissionData): Omit<ContestSubmissionRow, 'id' | 'created_at'> => {
  return {
    contest_id: data.contestId,
    participant_id: data.participantId,
    problem_id: data.problemId,
    submission_id: data.submissionId,
    submission_time: data.submissionTime,
    minutes_from_start: data.minutesFromStart || null,
    is_accepted: data.isAccepted,
    penalty_minutes: data.penaltyMinutes || 0,
    points_earned: data.pointsEarned || 0,
  };
};

// ============================================================================
// Contest Announcement Mappers
// ============================================================================

export const mapContestAnnouncementRowToContestAnnouncement = (row: ContestAnnouncementRow): ContestAnnouncement => {
  return {
    id: row.id,
    contestId: row.contest_id,
    announcementTitle: row.announcement_title,
    announcementContent: row.announcement_content,
    announcementType: row.announcement_type as any,
    isImportant: row.is_important,
    isPinned: row.is_pinned,
    createdBy: row.created_by || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

export const mapCreateContestAnnouncementDataToRow = (data: CreateContestAnnouncementData): Omit<ContestAnnouncementRow, 'id' | 'created_at' | 'updated_at'> => {
  return {
    contest_id: data.contestId,
    announcement_title: data.announcementTitle,
    announcement_content: data.announcementContent,
    announcement_type: data.announcementType || 'general',
    is_important: data.isImportant || false,
    is_pinned: data.isPinned || false,
    created_by: data.createdBy || null,
  };
};

// ============================================================================
// Utility Functions
// ============================================================================

export const generateSlug = (name: string): string => {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};



