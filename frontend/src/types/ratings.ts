/**
 * Ratings related types
 * Matching backend types from server/src/types/ratings.ts
 */

export type RatingCategory = 'overall' | 'contest' | 'problem_solving' | 'weekly' | 'monthly';
export type Division = 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond' | 'Master';
export type ChangeReason = 'contest_participation' | 'problem_solved' | 'admin_adjustment' | 'system_calculation';
export type SupportedLanguage = 'Python' | 'Java' | 'C++' | 'JavaScript' | 'Go' | 'Rust' | 'C#';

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



