/**
 * Types for gamification system
 * Following code.sql schema exactly
 */

// ============================================================================
// Database Row Types (snake_case)
// ============================================================================

export interface UserGamificationRow {
  id: string;
  user_id: string;
  total_points: number;
  current_level: number;
  level_name: string;
  experience_points: number;
  experience_points_to_next_level: number;
  current_streak: number;
  longest_streak: number;
  last_practice_date: Date | null;
  problems_solved: number;
  contests_participated: number;
  contests_won: number;
  created_at: Date;
  updated_at: Date;
}

export interface UserBadgeRow {
  id: string;
  user_id: string;
  badge_name: string;
  badge_type: string;
  badge_description: string | null;
  badge_icon_url: string | null;
  earned_at: Date;
  created_at: Date;
}

export interface UserLearningGoalRow {
  id: string;
  user_id: string;
  goal_title: string;
  goal_description: string | null;
  goal_type: string;
  target_value: number;
  current_value: number;
  unit: string;
  start_date: Date;
  end_date: Date | null;
  status: string;
  completed_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

// ============================================================================
// Application Types (camelCase)
// ============================================================================

export type LevelName = 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond' | 'Master';
export type BadgeType = 'problem_solving' | 'contest' | 'streak' | 'social' | 'special' | 'milestone';
export type GoalType = 'daily' | 'weekly' | 'monthly' | 'custom';
export type GoalStatus = 'active' | 'completed' | 'paused' | 'cancelled';
export type GoalUnit = 'problems' | 'hours' | 'contests' | 'topics';

export interface UserGamification {
  id: string;
  userId: string;
  totalPoints: number;
  currentLevel: number;
  levelName: LevelName;
  experiencePoints: number;
  experiencePointsToNextLevel: number;
  currentStreak: number;
  longestStreak: number;
  lastPracticeDate: Date | null;
  problemsSolved: number;
  contestsParticipated: number;
  contestsWon: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserBadge {
  id: string;
  userId: string;
  badgeName: string;
  badgeType: BadgeType;
  badgeDescription: string | null;
  badgeIconUrl: string | null;
  earnedAt: Date;
  createdAt: Date;
}

export interface UserLearningGoal {
  id: string;
  userId: string;
  goalTitle: string;
  goalDescription: string | null;
  goalType: GoalType;
  targetValue: number;
  currentValue: number;
  unit: GoalUnit;
  startDate: Date;
  endDate: Date | null;
  status: GoalStatus;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================================
// DTOs (Data Transfer Objects)
// ============================================================================

export interface CreateGamificationData {
  userId: string;
  totalPoints?: number;
  currentLevel?: number;
  levelName?: LevelName;
  experiencePoints?: number;
  experiencePointsToNextLevel?: number;
  currentStreak?: number;
  longestStreak?: number;
  lastPracticeDate?: Date | null;
  problemsSolved?: number;
  contestsParticipated?: number;
  contestsWon?: number;
}

export interface UpdateGamificationData {
  totalPoints?: number;
  currentLevel?: number;
  levelName?: LevelName;
  experiencePoints?: number;
  experiencePointsToNextLevel?: number;
  currentStreak?: number;
  longestStreak?: number;
  lastPracticeDate?: Date | null;
  problemsSolved?: number;
  contestsParticipated?: number;
  contestsWon?: number;
}

export interface CreateLearningGoalData {
  userId: string;
  goalTitle: string;
  goalDescription?: string | null;
  goalType: GoalType;
  targetValue: number;
  currentValue?: number;
  unit: GoalUnit;
  startDate?: Date;
  endDate?: Date | null;
  status?: GoalStatus;
}

export interface UpdateLearningGoalData {
  goalTitle?: string;
  goalDescription?: string | null;
  goalType?: GoalType;
  targetValue?: number;
  currentValue?: number;
  unit?: GoalUnit;
  endDate?: Date | null;
  status?: GoalStatus;
  completedAt?: Date | null;
}



