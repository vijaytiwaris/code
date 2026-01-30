/**
 * Types for ratings schema
 * Following code.sql schema exactly
 */

// ============================================================================
// Rating Category and Division Types
// ============================================================================

export type RatingCategory = 'overall' | 'contest' | 'problem_solving' | 'weekly' | 'monthly';
export type Division = 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond' | 'Master';
export type ChangeReason = 'contest_participation' | 'problem_solved' | 'admin_adjustment' | 'system_calculation';
export type SupportedLanguage = 'Python' | 'Java' | 'C++' | 'JavaScript' | 'Go' | 'Rust' | 'C#';

// ============================================================================
// Database Row Types (snake_case)
// ============================================================================

export interface UserRatingRow {
  id: string;
  user_id: string;
  current_rating: number;
  peak_rating: number;
  rating_category: string;
  division: string;
  contests_participated: number;
  contests_won: number;
  best_rank: number | null;
  average_rank: number | null;
  rating_change: number;
  last_rating_update: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface RatingHistoryRow {
  id: string;
  user_id: string;
  contest_id: string | null;
  old_rating: number;
  new_rating: number;
  rating_change: number;
  rating_category: string;
  change_reason: string | null;
  division_before: string | null;
  division_after: string | null;
  rank_before: number | null;
  rank_after: number | null;
  created_at: Date;
}

export interface GlobalLeaderboardRow {
  id: string;
  user_id: string;
  rank: number;
  rating: number;
  problems_solved: number;
  contests_participated: number;
  total_points: number;
  division: string;
  last_updated: Date;
  created_at: Date;
}

export interface WeeklyLeaderboardRow {
  id: string;
  user_id: string;
  week_start_date: Date;
  week_end_date: Date;
  rank: number;
  problems_solved: number;
  contests_participated: number;
  points_earned: number;
  rating_change: number;
  created_at: Date;
  updated_at: Date;
}

export interface MonthlyLeaderboardRow {
  id: string;
  user_id: string;
  year: number;
  month: number;
  rank: number;
  problems_solved: number;
  contests_participated: number;
  points_earned: number;
  rating_change: number;
  created_at: Date;
  updated_at: Date;
}

export interface TopicWiseLeaderboardRow {
  id: string;
  user_id: string;
  category_id: string;
  rank: number;
  problems_solved: number;
  accuracy: number;
  average_time_minutes: number | null;
  last_updated: Date;
  created_at: Date;
}

export interface LanguageWiseLeaderboardRow {
  id: string;
  user_id: string;
  language: string;
  rank: number;
  problems_solved: number;
  submissions_count: number;
  acceptance_rate: number;
  last_updated: Date;
  created_at: Date;
}

export interface CountryLeaderboardRow {
  id: string;
  user_id: string;
  country: string;
  rank: number;
  rating: number;
  problems_solved: number;
  contests_participated: number;
  last_updated: Date;
  created_at: Date;
}

export interface ContestRatingChangeRow {
  id: string;
  contest_id: string;
  user_id: string;
  old_rating: number;
  new_rating: number;
  rating_change: number;
  rank_in_contest: number | null;
  problems_solved: number;
  penalty_minutes: number;
  created_at: Date;
}

// ============================================================================
// Application Types (camelCase)
// ============================================================================

export interface UserRating {
  id: string;
  userId: string;
  currentRating: number;
  peakRating: number;
  ratingCategory: RatingCategory;
  division: Division;
  contestsParticipated: number;
  contestsWon: number;
  bestRank: number | null;
  averageRank: number | null;
  ratingChange: number;
  lastRatingUpdate: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface RatingHistory {
  id: string;
  userId: string;
  contestId: string | null;
  oldRating: number;
  newRating: number;
  ratingChange: number;
  ratingCategory: RatingCategory;
  changeReason: ChangeReason | null;
  divisionBefore: Division | null;
  divisionAfter: Division | null;
  rankBefore: number | null;
  rankAfter: number | null;
  createdAt: Date;
}

export interface GlobalLeaderboard {
  id: string;
  userId: string;
  rank: number;
  rating: number;
  problemsSolved: number;
  contestsParticipated: number;
  totalPoints: number;
  division: Division;
  lastUpdated: Date;
  createdAt: Date;
}

export interface WeeklyLeaderboard {
  id: string;
  userId: string;
  weekStartDate: Date;
  weekEndDate: Date;
  rank: number;
  problemsSolved: number;
  contestsParticipated: number;
  pointsEarned: number;
  ratingChange: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface MonthlyLeaderboard {
  id: string;
  userId: string;
  year: number;
  month: number;
  rank: number;
  problemsSolved: number;
  contestsParticipated: number;
  pointsEarned: number;
  ratingChange: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TopicWiseLeaderboard {
  id: string;
  userId: string;
  categoryId: string;
  rank: number;
  problemsSolved: number;
  accuracy: number;
  averageTimeMinutes: number | null;
  lastUpdated: Date;
  createdAt: Date;
}

export interface LanguageWiseLeaderboard {
  id: string;
  userId: string;
  language: SupportedLanguage;
  rank: number;
  problemsSolved: number;
  submissionsCount: number;
  acceptanceRate: number;
  lastUpdated: Date;
  createdAt: Date;
}

export interface CountryLeaderboard {
  id: string;
  userId: string;
  country: string;
  rank: number;
  rating: number;
  problemsSolved: number;
  contestsParticipated: number;
  lastUpdated: Date;
  createdAt: Date;
}

export interface ContestRatingChange {
  id: string;
  contestId: string;
  userId: string;
  oldRating: number;
  newRating: number;
  ratingChange: number;
  rankInContest: number | null;
  problemsSolved: number;
  penaltyMinutes: number;
  createdAt: Date;
}

// ============================================================================
// DTOs (Data Transfer Objects)
// ============================================================================

export interface CreateUserRatingData {
  userId: string;
  currentRating?: number;
  peakRating?: number;
  ratingCategory?: RatingCategory;
  division?: Division;
  contestsParticipated?: number;
  contestsWon?: number;
  bestRank?: number | null;
  averageRank?: number | null;
  ratingChange?: number;
  lastRatingUpdate?: Date | null;
}

export interface UpdateUserRatingData {
  currentRating?: number;
  peakRating?: number;
  ratingCategory?: RatingCategory;
  division?: Division;
  contestsParticipated?: number;
  contestsWon?: number;
  bestRank?: number | null;
  averageRank?: number | null;
  ratingChange?: number;
  lastRatingUpdate?: Date | null;
}

export interface CreateRatingHistoryData {
  userId: string;
  contestId?: string | null;
  oldRating: number;
  newRating: number;
  ratingChange: number;
  ratingCategory?: RatingCategory;
  changeReason?: ChangeReason | null;
  divisionBefore?: Division | null;
  divisionAfter?: Division | null;
  rankBefore?: number | null;
  rankAfter?: number | null;
}

export interface ContestPerformance {
  rank: number;
  problemsSolved: number;
  penaltyMinutes: number;
  totalParticipants: number;
}

export interface LeaderboardEntry {
  userId: string;
  rank: number;
  rating?: number;
  problemsSolved?: number;
  contestsParticipated?: number;
  totalPoints?: number;
  pointsEarned?: number;
  ratingChange?: number;
  division?: Division;
  accuracy?: number;
  acceptanceRate?: number;
  submissionsCount?: number;
  averageTimeMinutes?: number | null;
  country?: string;
  weekStartDate?: Date;
  weekEndDate?: Date;
  year?: number;
  month?: number;
  categoryId?: string;
  language?: SupportedLanguage;
}



