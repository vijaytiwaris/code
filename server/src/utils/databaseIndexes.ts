/**
 * Database Index Optimization
 * 
 * Scripts to create and optimize database indexes for better query performance
 */

import { query } from '@/config/database';
import logger from '@/utils/logger';

/**
 * Create recommended indexes for better performance
 */
export const createRecommendedIndexes = async (): Promise<void> => {
  try {
    logger.info('Creating recommended database indexes...');

    // Problems table indexes
    await query(`
      CREATE INDEX IF NOT EXISTS idx_problems_difficulty ON problems.problems(difficulty_level);
      CREATE INDEX IF NOT EXISTS idx_problems_category ON problems.problems(category_id);
      CREATE INDEX IF NOT EXISTS idx_problems_premium ON problems.problems(is_premium);
      CREATE INDEX IF NOT EXISTS idx_problems_created ON problems.problems(created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_problems_acceptance ON problems.problems(acceptance_rate DESC);
      CREATE INDEX IF NOT EXISTS idx_problems_title_search ON problems.problems USING gin(to_tsvector('english', problem_title));
      CREATE INDEX IF NOT EXISTS idx_problems_statement_search ON problems.problems USING gin(to_tsvector('english', problem_statement));
    `);

    // Submissions table indexes
    await query(`
      CREATE INDEX IF NOT EXISTS idx_submissions_user ON problems.submissions(user_id);
      CREATE INDEX IF NOT EXISTS idx_submissions_problem ON problems.submissions(problem_id);
      CREATE INDEX IF NOT EXISTS idx_submissions_status ON problems.submissions(status);
      CREATE INDEX IF NOT EXISTS idx_submissions_created ON problems.submissions(created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_submissions_user_problem ON problems.submissions(user_id, problem_id);
    `);

    // Users table indexes
    await query(`
      CREATE INDEX IF NOT EXISTS idx_users_email ON users.users(email);
      CREATE INDEX IF NOT EXISTS idx_users_username ON users.users(username);
      CREATE INDEX IF NOT EXISTS idx_users_account_type ON users.users(account_type);
      CREATE INDEX IF NOT EXISTS idx_users_rating ON users.users(current_rating DESC);
    `);

    // Contests table indexes
    await query(`
      CREATE INDEX IF NOT EXISTS idx_contests_status ON contests.contests(status);
      CREATE INDEX IF NOT EXISTS idx_contests_start_date ON contests.contests(start_date);
      CREATE INDEX IF NOT EXISTS idx_contests_end_date ON contests.contests(end_date);
    `);

    // Leaderboard indexes
    await query(`
      CREATE INDEX IF NOT EXISTS idx_leaderboard_type ON leaderboards.leaderboards(leaderboard_type);
      CREATE INDEX IF NOT EXISTS idx_leaderboard_rank ON leaderboards.leaderboards(rank);
      CREATE INDEX IF NOT EXISTS idx_leaderboard_user ON leaderboards.leaderboards(user_id);
    `);

    logger.info('✅ Database indexes created successfully');
  } catch (error: any) {
    logger.error('Error creating indexes:', error);
    throw error;
  }
};

/**
 * Analyze tables for query optimization
 */
export const analyzeTables = async (): Promise<void> => {
  try {
    logger.info('Analyzing database tables for optimization...');

    const tables = [
      'problems.problems',
      'problems.submissions',
      'users.users',
      'contests.contests',
      'leaderboards.leaderboards',
    ];

    for (const table of tables) {
      await query(`ANALYZE ${table};`);
      logger.info(`Analyzed ${table}`);
    }

    logger.info('✅ Database analysis completed');
  } catch (error: any) {
    logger.error('Error analyzing tables:', error);
    throw error;
  }
};

/**
 * Vacuum tables to reclaim storage and update statistics
 */
export const vacuumTables = async (): Promise<void> => {
  try {
    logger.info('Vacuuming database tables...');

    const tables = [
      'problems.problems',
      'problems.submissions',
      'users.users',
      'contests.contests',
      'leaderboards.leaderboards',
    ];

    for (const table of tables) {
      await query(`VACUUM ANALYZE ${table};`);
      logger.info(`Vacuumed ${table}`);
    }

    logger.info('✅ Database vacuum completed');
  } catch (error: any) {
    logger.error('Error vacuuming tables:', error);
    throw error;
  }
};


