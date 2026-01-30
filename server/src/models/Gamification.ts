/**
 * Gamification Model - Data Transformation Layer
 * 
 * Maps database rows to application objects and vice-versa
 */

import {
  UserGamification,
  UserGamificationRow,
  UserBadge,
  UserBadgeRow,
  UserLearningGoal,
  UserLearningGoalRow,
  CreateGamificationData,
  UpdateGamificationData,
  CreateLearningGoalData,
  UpdateLearningGoalData,
} from '@/types/gamification';

// ============================================================================
// User Gamification Mappers
// ============================================================================

export function mapUserGamificationRowToUserGamification(row: UserGamificationRow): UserGamification {
  return {
    id: row.id,
    userId: row.user_id,
    totalPoints: row.total_points,
    currentLevel: row.current_level,
    levelName: row.level_name as any,
    experiencePoints: row.experience_points,
    experiencePointsToNextLevel: row.experience_points_to_next_level,
    currentStreak: row.current_streak,
    longestStreak: row.longest_streak,
    lastPracticeDate: row.last_practice_date,
    problemsSolved: row.problems_solved,
    contestsParticipated: row.contests_participated,
    contestsWon: row.contests_won,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapCreateGamificationDataToRow(data: CreateGamificationData): Partial<UserGamificationRow> {
  const row: Partial<UserGamificationRow> = {
    user_id: data.userId,
  };

  if (data.totalPoints !== undefined) row.total_points = data.totalPoints;
  if (data.currentLevel !== undefined) row.current_level = data.currentLevel;
  if (data.levelName !== undefined) row.level_name = data.levelName;
  if (data.experiencePoints !== undefined) row.experience_points = data.experiencePoints;
  if (data.experiencePointsToNextLevel !== undefined) row.experience_points_to_next_level = data.experiencePointsToNextLevel;
  if (data.currentStreak !== undefined) row.current_streak = data.currentStreak;
  if (data.longestStreak !== undefined) row.longest_streak = data.longestStreak;
  if (data.lastPracticeDate !== undefined) row.last_practice_date = data.lastPracticeDate;
  if (data.problemsSolved !== undefined) row.problems_solved = data.problemsSolved;
  if (data.contestsParticipated !== undefined) row.contests_participated = data.contestsParticipated;
  if (data.contestsWon !== undefined) row.contests_won = data.contestsWon;

  return row;
}

export function mapUpdateGamificationDataToRow(data: UpdateGamificationData): Partial<UserGamificationRow> {
  const row: Partial<UserGamificationRow> = {};

  if (data.totalPoints !== undefined) row.total_points = data.totalPoints;
  if (data.currentLevel !== undefined) row.current_level = data.currentLevel;
  if (data.levelName !== undefined) row.level_name = data.levelName;
  if (data.experiencePoints !== undefined) row.experience_points = data.experiencePoints;
  if (data.experiencePointsToNextLevel !== undefined) row.experience_points_to_next_level = data.experiencePointsToNextLevel;
  if (data.currentStreak !== undefined) row.current_streak = data.currentStreak;
  if (data.longestStreak !== undefined) row.longest_streak = data.longestStreak;
  if (data.lastPracticeDate !== undefined) row.last_practice_date = data.lastPracticeDate;
  if (data.problemsSolved !== undefined) row.problems_solved = data.problemsSolved;
  if (data.contestsParticipated !== undefined) row.contests_participated = data.contestsParticipated;
  if (data.contestsWon !== undefined) row.contests_won = data.contestsWon;

  return row;
}

// ============================================================================
// User Badge Mappers
// ============================================================================

export function mapUserBadgeRowToUserBadge(row: UserBadgeRow): UserBadge {
  return {
    id: row.id,
    userId: row.user_id,
    badgeName: row.badge_name,
    badgeType: row.badge_type as any,
    badgeDescription: row.badge_description,
    badgeIconUrl: row.badge_icon_url,
    earnedAt: row.earned_at,
    createdAt: row.created_at,
  };
}

// ============================================================================
// User Learning Goal Mappers
// ============================================================================

export function mapUserLearningGoalRowToUserLearningGoal(row: UserLearningGoalRow): UserLearningGoal {
  return {
    id: row.id,
    userId: row.user_id,
    goalTitle: row.goal_title,
    goalDescription: row.goal_description,
    goalType: row.goal_type as any,
    targetValue: row.target_value,
    currentValue: row.current_value,
    unit: row.unit as any,
    startDate: row.start_date,
    endDate: row.end_date,
    status: row.status as any,
    completedAt: row.completed_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapCreateLearningGoalDataToRow(data: CreateLearningGoalData): Partial<UserLearningGoalRow> {
  return {
    user_id: data.userId,
    goal_title: data.goalTitle,
    goal_description: data.goalDescription || null,
    goal_type: data.goalType,
    target_value: data.targetValue,
    current_value: data.currentValue || 0,
    unit: data.unit,
    start_date: data.startDate || new Date(),
    end_date: data.endDate || null,
    status: data.status || 'active',
  };
}

export function mapUpdateLearningGoalDataToRow(data: UpdateLearningGoalData): Partial<UserLearningGoalRow> {
  const row: Partial<UserLearningGoalRow> = {};

  if (data.goalTitle !== undefined) row.goal_title = data.goalTitle;
  if (data.goalDescription !== undefined) row.goal_description = data.goalDescription;
  if (data.goalType !== undefined) row.goal_type = data.goalType;
  if (data.targetValue !== undefined) row.target_value = data.targetValue;
  if (data.currentValue !== undefined) row.current_value = data.currentValue;
  if (data.unit !== undefined) row.unit = data.unit;
  if (data.endDate !== undefined) row.end_date = data.endDate;
  if (data.status !== undefined) row.status = data.status;
  if (data.completedAt !== undefined) row.completed_at = data.completedAt;

  return row;
}



