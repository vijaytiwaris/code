/**
 * Types for gamification
 * Matching backend types
 */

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
  lastPracticeDate: string | null;
  problemsSolved: number;
  contestsParticipated: number;
  contestsWon: number;
  createdAt: string;
  updatedAt: string;
}

export interface UserBadge {
  id: string;
  userId: string;
  badgeName: string;
  badgeType: BadgeType;
  badgeDescription: string | null;
  badgeIconUrl: string | null;
  earnedAt: string;
  createdAt: string;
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
  startDate: string;
  endDate: string | null;
  status: GoalStatus;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLearningGoalData {
  goalTitle: string;
  goalDescription?: string | null;
  goalType: GoalType;
  targetValue: number;
  unit: GoalUnit;
  startDate?: string;
  endDate?: string | null;
}

export interface UpdateLearningGoalData {
  goalTitle?: string;
  goalDescription?: string | null;
  goalType?: GoalType;
  targetValue?: number;
  currentValue?: number;
  unit?: GoalUnit;
  endDate?: string | null;
  status?: GoalStatus;
}



