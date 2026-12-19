/**
 * Types for dashboard
 * Dashboard statistics and activity data
 */

// ============================================================================
// Dashboard Statistics
// ============================================================================

export interface ProblemsSolvedByDifficulty {
  easy: number;
  medium: number;
  hard: number;
  expert: number;
}

export interface DashboardStats {
  totalProblemsSolved: number;
  problemsSolvedByDifficulty: ProblemsSolvedByDifficulty;
  totalContestsParticipated: number;
  currentStreak: number;
  longestStreak: number;
  currentRating: number | null;
  division: string | null;
  totalSubmissions: number;
  acceptedSubmissions: number;
  learningPathsEnrolled: number;
  learningPathsCompleted: number;
}

// ============================================================================
// Recent Activity
// ============================================================================

export type ActivityType = 'submission' | 'contest' | 'learning_path' | 'rating_change' | 'achievement';

export interface RecentActivity {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  timestamp: Date;
  metadata?: {
    submissionId?: string;
    problemId?: string;
    contestId?: string;
    pathId?: string;
    ratingChange?: number;
    badgeName?: string;
  };
}

// ============================================================================
// User Statistics
// ============================================================================

export interface UserStats {
  userId: string;
  totalProblemsSolved: number;
  problemsSolvedByDifficulty: ProblemsSolvedByDifficulty;
  totalSubmissions: number;
  acceptedSubmissions: number;
  acceptanceRate: number;
  totalContestsParticipated: number;
  contestsWon: number;
  currentRating: number | null;
  peakRating: number | null;
  currentStreak: number;
  longestStreak: number;
  totalPoints: number;
  currentLevel: number;
  levelName: string;
  learningPathsEnrolled: number;
  learningPathsCompleted: number;
  averageTimePerProblem: number | null; // in minutes
  mostUsedLanguage: string | null;
  problemsSolvedByLanguage: Record<string, number>;
}




export interface DailyProgressDay {
  date: string; // YYYY-MM-DD
  submissions: number;
  accepted: number;
  problemsSolved: number; // problems solved for the first time that day
}

export interface DailyProgress {
  days: DailyProgressDay[];
  summary: {
    rangeDays: number;
    activeDays: number;
    totalSubmissions: number;
    totalSolved: number;
    currentStreak: number;
    longestStreak: number;
    totalPoints: number;
  };
}
