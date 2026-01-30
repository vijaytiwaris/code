/**
 * Discovery Service - Business Logic Layer
 * 
 * Handles user discovery and social features
 */

import { query } from '@/config/database';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class DiscoveryService {
  /**
   * Discover users by query
   */
  async discoverUsers(queryText: string): Promise<any[]> {
    try {
      if (!queryText || !queryText.trim()) {
        return [];
      }

      const searchTerm = `%${queryText.trim()}%`;
      const searchQuery = `
        SELECT DISTINCT uc.id, uc.email, uc.username, uc.account_type,
               up.first_name, up.last_name, up.bio, up.location
        FROM users.users_credentials uc
        LEFT JOIN users.user_profiles up ON uc.id = up.user_id
        WHERE 
          uc.username ILIKE $1
          OR up.first_name ILIKE $1
          OR up.last_name ILIKE $1
          OR up.bio ILIKE $1
        ORDER BY 
          CASE WHEN uc.username ILIKE $1 THEN 1 ELSE 2 END,
          uc.username
        LIMIT 20
      `;

      const result = await query(searchQuery, [searchTerm]);
      return result.rows.map((row: any) => ({
        id: row.id,
        email: row.email,
        username: row.username,
        accountType: row.account_type,
        firstName: row.first_name,
        lastName: row.last_name,
        bio: row.bio,
        location: row.location,
      }));
    } catch (error: any) {
      logger.error('Discover users error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to discover users',
      };
    }
  }

  /**
   * Get top performers
   */
  async getTopPerformers(limit: number = 10): Promise<any[]> {
    try {
      const searchQuery = `
        SELECT uc.id, uc.username, uc.account_type,
               ur.current_rating, ur.division,
               (SELECT COUNT(*) FROM submissions.submissions s 
                WHERE s.user_id = uc.id AND s.submission_status = 'Accepted') as problems_solved
        FROM users.users_credentials uc
        INNER JOIN ratings.user_ratings ur ON uc.id = ur.user_id
        WHERE ur.current_rating > 0
        ORDER BY ur.current_rating DESC, problems_solved DESC
        LIMIT $1
      `;

      const result = await query(searchQuery, [limit]);
      return result.rows.map((row: any) => ({
        id: row.id,
        username: row.username,
        accountType: row.account_type,
        currentRating: parseFloat(row.current_rating || 0),
        division: row.division,
        problemsSolved: parseInt(row.problems_solved || 0, 10),
      }));
    } catch (error: any) {
      logger.error('Get top performers error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get top performers',
      };
    }
  }

  /**
   * Get most active users
   */
  async getMostActiveUsers(limit: number = 10): Promise<any[]> {
    try {
      const searchQuery = `
        SELECT uc.id, uc.username, uc.account_type,
               COUNT(DISTINCT s.id) as submission_count,
               COUNT(DISTINCT d.id) as discussion_count,
               COUNT(DISTINCT dc.id) as comment_count,
               (COUNT(DISTINCT s.id) * 2 + COUNT(DISTINCT d.id) * 3 + COUNT(DISTINCT dc.id)) as activity_score
        FROM users.users_credentials uc
        LEFT JOIN submissions.submissions s ON uc.id = s.user_id
        LEFT JOIN community.discussions d ON uc.id = d.user_id
        LEFT JOIN community.discussion_comments dc ON uc.id = dc.user_id
        WHERE s.created_at >= NOW() - INTERVAL '30 days'
           OR d.created_at >= NOW() - INTERVAL '30 days'
           OR dc.created_at >= NOW() - INTERVAL '30 days'
        GROUP BY uc.id, uc.username, uc.account_type
        ORDER BY activity_score DESC
        LIMIT $1
      `;

      const result = await query(searchQuery, [limit]);
      return result.rows.map((row: any) => ({
        id: row.id,
        username: row.username,
        accountType: row.account_type,
        submissionCount: parseInt(row.submission_count || 0, 10),
        discussionCount: parseInt(row.discussion_count || 0, 10),
        commentCount: parseInt(row.comment_count || 0, 10),
        activityScore: parseFloat(row.activity_score || 0),
      }));
    } catch (error: any) {
      logger.error('Get most active users error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get most active users',
      };
    }
  }

  /**
   * Get contributors (users who contribute content)
   */
  async getContributors(limit: number = 10): Promise<any[]> {
    try {
      const searchQuery = `
        SELECT uc.id, uc.username, uc.account_type,
               COUNT(DISTINCT d.id) as discussions_created,
               COUNT(DISTINCT dc.id) as comments_made,
               COUNT(DISTINCT vs.id) as videos_created,
               (COUNT(DISTINCT d.id) * 5 + COUNT(DISTINCT dc.id) * 2 + COUNT(DISTINCT vs.id) * 10) as contribution_score
        FROM users.users_credentials uc
        LEFT JOIN community.discussions d ON uc.id = d.user_id
        LEFT JOIN community.discussion_comments dc ON uc.id = dc.user_id
        LEFT JOIN system.video_solutions vs ON uc.id = vs.created_by
        GROUP BY uc.id, uc.username, uc.account_type
        HAVING contribution_score > 0
        ORDER BY contribution_score DESC
        LIMIT $1
      `;

      const result = await query(searchQuery, [limit]);
      return result.rows.map((row: any) => ({
        id: row.id,
        username: row.username,
        accountType: row.account_type,
        discussionsCreated: parseInt(row.discussions_created || 0, 10),
        commentsMade: parseInt(row.comments_made || 0, 10),
        videosCreated: parseInt(row.videos_created || 0, 10),
        contributionScore: parseFloat(row.contribution_score || 0),
      }));
    } catch (error: any) {
      logger.error('Get contributors error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get contributors',
      };
    }
  }

  /**
   * Get follow suggestions for user
   */
  async getFollowSuggestions(userId: string): Promise<any[]> {
    try {
      // Get users with similar interests (solved similar problems)
      const searchQuery = `
        WITH user_solved AS (
          SELECT DISTINCT problem_id
          FROM submissions.submissions
          WHERE user_id = $1 AND submission_status = 'Accepted'
        ),
        similar_users AS (
          SELECT s.user_id, COUNT(DISTINCT s.problem_id) as common_problems
          FROM submissions.submissions s
          INNER JOIN user_solved us ON s.problem_id = us.problem_id
          WHERE s.user_id != $1
            AND s.submission_status = 'Accepted'
          GROUP BY s.user_id
          HAVING COUNT(DISTINCT s.problem_id) >= 3
          ORDER BY common_problems DESC
          LIMIT 20
        )
        SELECT DISTINCT uc.id, uc.username, uc.account_type,
               up.first_name, up.last_name, up.bio,
               su.common_problems,
               (SELECT COUNT(*) FROM submissions.submissions s2 
                WHERE s2.user_id = uc.id AND s2.submission_status = 'Accepted') as problems_solved
        FROM users.users_credentials uc
        INNER JOIN similar_users su ON uc.id = su.user_id
        LEFT JOIN users.user_profiles up ON uc.id = up.user_id
        WHERE uc.id NOT IN (
          SELECT friend_id FROM users.user_friends WHERE user_id = $1
          UNION
          SELECT user_id FROM users.user_friends WHERE friend_id = $1
        )
        ORDER BY su.common_problems DESC, problems_solved DESC
        LIMIT 10
      `;

      const result = await query(searchQuery, [userId]);
      return result.rows.map((row: any) => ({
        id: row.id,
        username: row.username,
        accountType: row.account_type,
        firstName: row.first_name,
        lastName: row.last_name,
        bio: row.bio,
        commonProblems: parseInt(row.common_problems || 0, 10),
        problemsSolved: parseInt(row.problems_solved || 0, 10),
      }));
    } catch (error: any) {
      logger.error('Get follow suggestions error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get follow suggestions',
      };
    }
  }
}

export const discoveryService = new DiscoveryService();

