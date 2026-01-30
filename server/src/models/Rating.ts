/**
 * Rating Model Layer
 * 
 * Transformation functions for ratings schema tables:
 * - user_ratings
 * - rating_history
 * - global_leaderboard
 * - weekly_leaderboard
 * - monthly_leaderboard
 * - topic_wise_leaderboard
 * - language_wise_leaderboard
 * - country_leaderboard
 * - contest_rating_changes
 * 
 * Converts: Database Row (snake_case) ↔ Application Type (camelCase)
 */

import {
  UserRatingRow,
  UserRating,
  RatingHistoryRow,
  RatingHistory,
  GlobalLeaderboardRow,
  GlobalLeaderboard,
  WeeklyLeaderboardRow,
  WeeklyLeaderboard,
  MonthlyLeaderboardRow,
  MonthlyLeaderboard,
  TopicWiseLeaderboardRow,
  TopicWiseLeaderboard,
  LanguageWiseLeaderboardRow,
  LanguageWiseLeaderboard,
  CountryLeaderboardRow,
  CountryLeaderboard,
  ContestRatingChangeRow,
  ContestRatingChange,
  CreateUserRatingData,
  UpdateUserRatingData,
  CreateRatingHistoryData,
} from '@/types/ratings';

// ============================================================================
// User Rating Mappers
// ============================================================================

export const mapUserRatingRowToUserRating = (row: UserRatingRow): UserRating => {
  return {
    id: row.id,
    userId: row.user_id,
    currentRating: row.current_rating,
    peakRating: row.peak_rating,
    ratingCategory: row.rating_category as any,
    division: row.division as any,
    contestsParticipated: row.contests_participated,
    contestsWon: row.contests_won,
    bestRank: row.best_rank,
    averageRank: row.average_rank,
    ratingChange: row.rating_change,
    lastRatingUpdate: row.last_rating_update,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

export const mapCreateUserRatingDataToRow = (data: CreateUserRatingData): Omit<UserRatingRow, 'id' | 'created_at' | 'updated_at'> => {
  return {
    user_id: data.userId,
    current_rating: data.currentRating || 1500,
    peak_rating: data.peakRating || 1500,
    rating_category: data.ratingCategory || 'overall',
    division: data.division || 'Bronze',
    contests_participated: data.contestsParticipated || 0,
    contests_won: data.contestsWon || 0,
    best_rank: data.bestRank || null,
    average_rank: data.averageRank || null,
    rating_change: data.ratingChange || 0,
    last_rating_update: data.lastRatingUpdate || null,
  };
};

export const mapUpdateUserRatingDataToRow = (data: UpdateUserRatingData): Partial<UserRatingRow> => {
  const row: Partial<UserRatingRow> = {};
  
  if (data.currentRating !== undefined) row.current_rating = data.currentRating;
  if (data.peakRating !== undefined) row.peak_rating = data.peakRating;
  if (data.ratingCategory !== undefined) row.rating_category = data.ratingCategory;
  if (data.division !== undefined) row.division = data.division;
  if (data.contestsParticipated !== undefined) row.contests_participated = data.contestsParticipated;
  if (data.contestsWon !== undefined) row.contests_won = data.contestsWon;
  if (data.bestRank !== undefined) row.best_rank = data.bestRank;
  if (data.averageRank !== undefined) row.average_rank = data.averageRank;
  if (data.ratingChange !== undefined) row.rating_change = data.ratingChange;
  if (data.lastRatingUpdate !== undefined) row.last_rating_update = data.lastRatingUpdate;
  
  return row;
};

// ============================================================================
// Rating History Mappers
// ============================================================================

export const mapRatingHistoryRowToRatingHistory = (row: RatingHistoryRow): RatingHistory => {
  return {
    id: row.id,
    userId: row.user_id,
    contestId: row.contest_id,
    oldRating: row.old_rating,
    newRating: row.new_rating,
    ratingChange: row.rating_change,
    ratingCategory: row.rating_category as any,
    changeReason: row.change_reason as any,
    divisionBefore: row.division_before as any,
    divisionAfter: row.division_after as any,
    rankBefore: row.rank_before,
    rankAfter: row.rank_after,
    createdAt: row.created_at,
  };
};

export const mapCreateRatingHistoryDataToRow = (data: CreateRatingHistoryData): Omit<RatingHistoryRow, 'id' | 'created_at'> => {
  return {
    user_id: data.userId,
    contest_id: data.contestId || null,
    old_rating: data.oldRating,
    new_rating: data.newRating,
    rating_change: data.ratingChange,
    rating_category: data.ratingCategory || 'overall',
    change_reason: data.changeReason || null,
    division_before: data.divisionBefore || null,
    division_after: data.divisionAfter || null,
    rank_before: data.rankBefore || null,
    rank_after: data.rankAfter || null,
  };
};

// ============================================================================
// Global Leaderboard Mappers
// ============================================================================

export const mapGlobalLeaderboardRowToGlobalLeaderboard = (row: GlobalLeaderboardRow): GlobalLeaderboard => {
  return {
    id: row.id,
    userId: row.user_id,
    rank: row.rank,
    rating: row.rating,
    problemsSolved: row.problems_solved,
    contestsParticipated: row.contests_participated,
    totalPoints: row.total_points,
    division: row.division as any,
    lastUpdated: row.last_updated,
    createdAt: row.created_at,
  };
};

// ============================================================================
// Weekly Leaderboard Mappers
// ============================================================================

export const mapWeeklyLeaderboardRowToWeeklyLeaderboard = (row: WeeklyLeaderboardRow): WeeklyLeaderboard => {
  return {
    id: row.id,
    userId: row.user_id,
    weekStartDate: row.week_start_date,
    weekEndDate: row.week_end_date,
    rank: row.rank,
    problemsSolved: row.problems_solved,
    contestsParticipated: row.contests_participated,
    pointsEarned: row.points_earned,
    ratingChange: row.rating_change,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

// ============================================================================
// Monthly Leaderboard Mappers
// ============================================================================

export const mapMonthlyLeaderboardRowToMonthlyLeaderboard = (row: MonthlyLeaderboardRow): MonthlyLeaderboard => {
  return {
    id: row.id,
    userId: row.user_id,
    year: row.year,
    month: row.month,
    rank: row.rank,
    problemsSolved: row.problems_solved,
    contestsParticipated: row.contests_participated,
    pointsEarned: row.points_earned,
    ratingChange: row.rating_change,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

// ============================================================================
// Topic Wise Leaderboard Mappers
// ============================================================================

export const mapTopicWiseLeaderboardRowToTopicWiseLeaderboard = (row: TopicWiseLeaderboardRow): TopicWiseLeaderboard => {
  return {
    id: row.id,
    userId: row.user_id,
    categoryId: row.category_id,
    rank: row.rank,
    problemsSolved: row.problems_solved,
    accuracy: row.accuracy,
    averageTimeMinutes: row.average_time_minutes,
    lastUpdated: row.last_updated,
    createdAt: row.created_at,
  };
};

// ============================================================================
// Language Wise Leaderboard Mappers
// ============================================================================

export const mapLanguageWiseLeaderboardRowToLanguageWiseLeaderboard = (row: LanguageWiseLeaderboardRow): LanguageWiseLeaderboard => {
  return {
    id: row.id,
    userId: row.user_id,
    language: row.language as any,
    rank: row.rank,
    problemsSolved: row.problems_solved,
    submissionsCount: row.submissions_count,
    acceptanceRate: row.acceptance_rate,
    lastUpdated: row.last_updated,
    createdAt: row.created_at,
  };
};

// ============================================================================
// Country Leaderboard Mappers
// ============================================================================

export const mapCountryLeaderboardRowToCountryLeaderboard = (row: CountryLeaderboardRow): CountryLeaderboard => {
  return {
    id: row.id,
    userId: row.user_id,
    country: row.country,
    rank: row.rank,
    rating: row.rating,
    problemsSolved: row.problems_solved,
    contestsParticipated: row.contests_participated,
    lastUpdated: row.last_updated,
    createdAt: row.created_at,
  };
};

// ============================================================================
// Contest Rating Change Mappers
// ============================================================================

export const mapContestRatingChangeRowToContestRatingChange = (row: ContestRatingChangeRow): ContestRatingChange => {
  return {
    id: row.id,
    contestId: row.contest_id,
    userId: row.user_id,
    oldRating: row.old_rating,
    newRating: row.new_rating,
    ratingChange: row.rating_change,
    rankInContest: row.rank_in_contest,
    problemsSolved: row.problems_solved,
    penaltyMinutes: row.penalty_minutes,
    createdAt: row.created_at,
  };
};



