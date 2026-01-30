/**
 * Search Service - Business Logic Layer
 * 
 * Handles advanced search functionality with PostgreSQL full-text search,
 * fuzzy matching, and search ranking
 */

import { query } from '@/config/database';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { SearchFilters, ProblemSearchResult } from '@/types/search';
import { Problem } from '@/types/problems';
import { problemRepository } from '@/repositories/problemRepository';
import { mapProblemRowToProblem } from '@/models/Problem';
import { ProblemRow } from '@/types/problems';

class SearchService {
  /**
   * Search problems with filters
   */
  async searchProblems(queryText: string, filters?: SearchFilters): Promise<ProblemSearchResult> {
    try {
      const limit = filters?.limit || 20;
      const offset = filters?.offset || 0;
      const sortBy = filters?.sortBy || 'relevance';

      // Build WHERE clause
      const conditions: string[] = [];
      const params: any[] = [];
      let paramIndex = 1;

      // Full-text search on problem title and statement
      if (queryText && queryText.trim()) {
        conditions.push(`
          (to_tsvector('english', COALESCE(p.problem_title, '') || ' ' || COALESCE(p.problem_statement, '')) 
           @@ plainto_tsquery('english', $${paramIndex})
           OR p.problem_title ILIKE $${paramIndex + 1}
           OR p.problem_slug ILIKE $${paramIndex + 2})
        `);
        const searchTerm = `%${queryText.trim()}%`;
        params.push(queryText.trim(), searchTerm, searchTerm);
        paramIndex += 3;
      }

      // Difficulty filter
      if (filters?.difficulty) {
        conditions.push(`p.difficulty_level = $${paramIndex}`);
        params.push(filters.difficulty);
        paramIndex++;
      }

      // Category filter
      if (filters?.categoryId) {
        conditions.push(`p.category_id = $${paramIndex}`);
        params.push(filters.categoryId);
        paramIndex++;
      }

      // Premium filter
      if (filters?.isPremium !== undefined) {
        conditions.push(`p.is_premium = $${paramIndex}`);
        params.push(filters.isPremium);
        paramIndex++;
      }

      // Acceptance rate filters
      if (filters?.minAcceptanceRate !== undefined) {
        conditions.push(`p.acceptance_rate >= $${paramIndex}`);
        params.push(filters.minAcceptanceRate);
        paramIndex++;
      }
      if (filters?.maxAcceptanceRate !== undefined) {
        conditions.push(`p.acceptance_rate <= $${paramIndex}`);
        params.push(filters.maxAcceptanceRate);
        paramIndex++;
      }

      // Tags filter
      let tagJoin = '';
      if (filters?.tags && filters.tags.length > 0) {
        tagJoin = `
          INNER JOIN problems.problem_tag_mapping ptm ON p.id = ptm.problem_id
          INNER JOIN problems.problem_tags pt ON ptm.tag_id = pt.id
        `;
        conditions.push(`pt.tag_name = ANY($${paramIndex})`);
        params.push(filters.tags);
        paramIndex++;
      }

      // Company filter
      let companyJoin = '';
      if (filters?.companyId) {
        companyJoin = `
          INNER JOIN problems.company_problem_mapping cpm ON p.id = cpm.problem_id
        `;
        conditions.push(`cpm.company_id = $${paramIndex}`);
        params.push(filters.companyId);
        paramIndex++;
      }

      // Build ORDER BY clause
      let orderBy = '';
      switch (sortBy) {
        case 'relevance':
          if (queryText && queryText.trim()) {
            orderBy = `ts_rank(to_tsvector('english', COALESCE(p.problem_title, '') || ' ' || COALESCE(p.problem_statement, '')), plainto_tsquery('english', $1)) DESC, p.acceptance_rate DESC`;
          } else {
            orderBy = 'p.acceptance_rate DESC';
          }
          break;
        case 'acceptance_rate':
          orderBy = 'p.acceptance_rate DESC';
          break;
        case 'difficulty':
          orderBy = `CASE p.difficulty_level 
            WHEN 'Easy' THEN 1 
            WHEN 'Medium' THEN 2 
            WHEN 'Hard' THEN 3 
            WHEN 'Expert' THEN 4 
            END ASC`;
          break;
        case 'recent':
          orderBy = 'p.created_at DESC';
          break;
        case 'popular':
          orderBy = 'p.total_submissions DESC';
          break;
        default:
          orderBy = 'p.acceptance_rate DESC';
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const groupBy = (tagJoin || companyJoin) ? 'GROUP BY p.id' : '';

      // Get total count
      const countQuery = `
        SELECT COUNT(DISTINCT p.id) as total
        FROM problems.problems p
        ${tagJoin}
        ${companyJoin}
        ${whereClause}
      `;
      const countResult = await query(countQuery, params);
      const total = parseInt(countResult.rows[0]?.total || '0', 10);

      // Get problems
      const searchQuery = `
        SELECT DISTINCT p.*
        FROM problems.problems p
        ${tagJoin}
        ${companyJoin}
        ${whereClause}
        ${groupBy}
        ORDER BY ${orderBy}
        LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
      `;
      params.push(limit, offset);

      const result = await query(searchQuery, params);
      const problems = result.rows.map((row: any) => mapProblemRowToProblem(row));

      return {
        items: problems,
        total,
        page: Math.floor(offset / limit) + 1,
        limit,
        hasMore: offset + limit < total,
      };
    } catch (error: any) {
      logger.error('Search problems error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to search problems',
      };
    }
  }

  /**
   * Fuzzy search for problems
   */
  async fuzzySearch(queryText: string): Promise<Problem[]> {
    try {
      if (!queryText || !queryText.trim()) {
        return [];
      }

      // Use PostgreSQL similarity function (pg_trgm extension)
      // Fallback to ILIKE if extension not available
      const searchQuery = `
        SELECT p.*,
          GREATEST(
            similarity(p.problem_title, $1),
            similarity(p.problem_slug, $1),
            similarity(COALESCE(p.problem_statement, ''), $1)
          ) as similarity_score
        FROM problems.problems p
        WHERE 
          p.problem_title % $1
          OR p.problem_slug % $1
          OR p.problem_statement % $1
        ORDER BY similarity_score DESC
        LIMIT 20
      `;

      try {
        const result = await query(searchQuery, [queryText.trim()]);
        return result.rows.map((row: any) => mapProblemRowToProblem(row as ProblemRow));
      } catch (error: any) {
        // If pg_trgm extension not available, fallback to ILIKE
        logger.warn('Fuzzy search extension not available, using ILIKE fallback');
        return this.searchProblems(queryText, { limit: 20 }).then(result => result.items);
      }
    } catch (error: any) {
      logger.error('Fuzzy search error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to perform fuzzy search',
      };
    }
  }

  /**
   * Full-text search using PostgreSQL tsvector
   */
  async fullTextSearch(queryText: string): Promise<Problem[]> {
    try {
      if (!queryText || !queryText.trim()) {
        return [];
      }

      const searchQuery = `
        SELECT p.*,
          ts_rank(
            to_tsvector('english', COALESCE(p.problem_title, '') || ' ' || COALESCE(p.problem_statement, '')),
            plainto_tsquery('english', $1)
          ) as rank
        FROM problems.problems p
        WHERE 
          to_tsvector('english', COALESCE(p.problem_title, '') || ' ' || COALESCE(p.problem_statement, ''))
          @@ plainto_tsquery('english', $1)
        ORDER BY rank DESC, p.acceptance_rate DESC
        LIMIT 50
      `;

      const result = await query(searchQuery, [queryText.trim()]);
      return result.rows.map((row: any) => mapProblemRowToProblem(row as ProblemRow));
    } catch (error: any) {
      logger.error('Full-text search error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to perform full-text search',
      };
    }
  }

  /**
   * Search problems by tags
   */
  async searchByTags(tags: string[]): Promise<Problem[]> {
    try {
      if (!tags || tags.length === 0) {
        return [];
      }

      const searchQuery = `
        SELECT DISTINCT p.*
        FROM problems.problems p
        INNER JOIN problems.problem_tag_mapping ptm ON p.id = ptm.problem_id
        INNER JOIN problems.problem_tags pt ON ptm.tag_id = pt.id
        WHERE pt.tag_name = ANY($1)
        ORDER BY p.acceptance_rate DESC
        LIMIT 50
      `;

      const result = await query(searchQuery, [tags]);
      return result.rows.map((row: any) => mapProblemRowToProblem(row as ProblemRow));
    } catch (error: any) {
      logger.error('Search by tags error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to search by tags',
      };
    }
  }

  /**
   * Search problems by company
   */
  async searchByCompany(companyId: string): Promise<Problem[]> {
    try {
      const searchQuery = `
        SELECT p.*
        FROM problems.problems p
        INNER JOIN problems.company_problem_mapping cpm ON p.id = cpm.problem_id
        WHERE cpm.company_id = $1
        ORDER BY cpm.frequency_rank ASC, p.acceptance_rate DESC
        LIMIT 50
      `;

      const result = await query(searchQuery, [companyId]);
      return result.rows.map((row: any) => mapProblemRowToProblem(row as ProblemRow));
    } catch (error: any) {
      logger.error('Search by company error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to search by company',
      };
    }
  }

  /**
   * Get trending problems
   */
  async getTrendingProblems(limit: number = 10): Promise<any[]> {
    try {
      const searchQuery = `
        SELECT p.*,
          (p.views_count * 0.3 + p.total_submissions * 0.5 + 
           (SELECT COUNT(*) FROM community.discussions d WHERE d.problem_id = p.id) * 0.2) as trend_score
        FROM problems.problems p
        WHERE p.created_at >= NOW() - INTERVAL '30 days'
        ORDER BY trend_score DESC, p.acceptance_rate DESC
        LIMIT $1
      `;

      const result = await query(searchQuery, [limit]);
      return result.rows.map((row: any) => ({
        problem: mapProblemRowToProblem(row as ProblemRow),
        trendScore: parseFloat(row.trend_score || 0),
      }));
    } catch (error: any) {
      logger.error('Get trending problems error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get trending problems',
      };
    }
  }

  /**
   * Get most solved problems
   */
  async getMostSolvedProblems(limit: number = 10): Promise<Problem[]> {
    try {
      const searchQuery = `
        SELECT p.*
        FROM problems.problems p
        ORDER BY p.total_submissions DESC, p.acceptance_rate DESC
        LIMIT $1
      `;

      const result = await query(searchQuery, [limit]);
      return result.rows.map((row: any) => mapProblemRowToProblem(row as ProblemRow));
    } catch (error: any) {
      logger.error('Get most solved problems error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get most solved problems',
      };
    }
  }

  /**
   * Get recently added problems
   */
  async getRecentlyAddedProblems(limit: number = 10): Promise<Problem[]> {
    try {
      const searchQuery = `
        SELECT p.*
        FROM problems.problems p
        ORDER BY p.created_at DESC
        LIMIT $1
      `;

      const result = await query(searchQuery, [limit]);
      return result.rows.map((row: any) => mapProblemRowToProblem(row as ProblemRow));
    } catch (error: any) {
      logger.error('Get recently added problems error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get recently added problems',
      };
    }
  }

  /**
   * Get editor's picks
   */
  async getEditorsPicks(limit: number = 10): Promise<Problem[]> {
    try {
      // Editor's picks are problems with high acceptance rate and good engagement
      const searchQuery = `
        SELECT p.*
        FROM problems.problems p
        WHERE p.acceptance_rate >= 50
          AND p.total_submissions >= 100
          AND (SELECT COUNT(*) FROM community.discussions d WHERE d.problem_id = p.id) >= 5
        ORDER BY p.acceptance_rate DESC, p.total_submissions DESC
        LIMIT $1
      `;

      const result = await query(searchQuery, [limit]);
      return result.rows.map((row: any) => mapProblemRowToProblem(row as ProblemRow));
    } catch (error: any) {
      logger.error('Get editor\'s picks error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get editor\'s picks',
      };
    }
  }

  /**
   * Get similar problems
   */
  async getSimilarProblems(problemId: string, limit: number = 10): Promise<any[]> {
    try {
      // Get problem details
      const problem = await problemRepository.getById(problemId);
      if (!problem) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Problem not found',
        };
      }

      // Find similar problems based on tags and category
      const searchQuery = `
        WITH problem_tags AS (
          SELECT pt.tag_id
          FROM problems.problem_tag_mapping pt
          WHERE pt.problem_id = $1
        ),
        problem_companies AS (
          SELECT cpm.company_id
          FROM problems.company_problem_mapping cpm
          WHERE cpm.problem_id = $1
        )
        SELECT DISTINCT p.*,
          (
            (SELECT COUNT(*) FROM problems.problem_tag_mapping ptm 
             WHERE ptm.problem_id = p.id AND ptm.tag_id IN (SELECT tag_id FROM problem_tags)) * 0.5 +
            (SELECT COUNT(*) FROM problems.company_problem_mapping cpm2 
             WHERE cpm2.problem_id = p.id AND cpm2.company_id IN (SELECT company_id FROM problem_companies)) * 0.3 +
            (CASE WHEN p.category_id = $2 THEN 0.2 ELSE 0 END)
          ) as similarity_score
        FROM problems.problems p
        WHERE p.id != $1
          AND (
            EXISTS (SELECT 1 FROM problems.problem_tag_mapping ptm 
                    WHERE ptm.problem_id = p.id AND ptm.tag_id IN (SELECT tag_id FROM problem_tags))
            OR EXISTS (SELECT 1 FROM problems.company_problem_mapping cpm2 
                       WHERE cpm2.problem_id = p.id AND cpm2.company_id IN (SELECT company_id FROM problem_companies))
            OR p.category_id = $2
          )
        ORDER BY similarity_score DESC, p.acceptance_rate DESC
        LIMIT $3
      `;

      const result = await query(searchQuery, [problemId, problem.categoryId, limit]);
      
      return result.rows.map((row: any) => {
        const similarProblem = mapProblemRowToProblem(row as ProblemRow);
        return {
          problem: similarProblem,
          similarityScore: parseFloat(row.similarity_score || 0),
          commonTags: [], // Can be populated with actual common tags
          commonCompanies: [], // Can be populated with actual common companies
        };
      });
    } catch (error: any) {
      logger.error('Get similar problems error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get similar problems',
      };
    }
  }

  /**
   * Get recommended problems for user
   */
  async getRecommendedForUser(userId: string, limit: number = 10): Promise<Problem[]> {
    try {
      // Get user's solved problems and preferences
      const userSolvedQuery = `
        SELECT DISTINCT problem_id
        FROM submissions.submissions
        WHERE user_id = $1 AND submission_status = 'Accepted'
      `;
      const solvedResult = await query(userSolvedQuery, [userId]);
      const solvedProblemIds = solvedResult.rows.map((row: any) => row.problem_id);

      if (solvedProblemIds.length === 0) {
        // If user hasn't solved any problems, return popular problems
        return this.getMostSolvedProblems(limit);
      }

      // Get user's preferred tags and companies from solved problems
      const preferencesQuery = `
        WITH solved_tags AS (
          SELECT pt.tag_id, COUNT(*) as tag_count
          FROM problems.problem_tag_mapping pt
          WHERE pt.problem_id = ANY($1)
          GROUP BY pt.tag_id
          ORDER BY tag_count DESC
          LIMIT 5
        ),
        solved_companies AS (
          SELECT cpm.company_id, COUNT(*) as company_count
          FROM problems.company_problem_mapping cpm
          WHERE cpm.problem_id = ANY($1)
          GROUP BY cpm.company_id
          ORDER BY company_count DESC
          LIMIT 5
        )
        SELECT DISTINCT p.*
        FROM problems.problems p
        WHERE p.id != ALL($1)
          AND (
            EXISTS (
              SELECT 1 FROM problems.problem_tag_mapping ptm
              WHERE ptm.problem_id = p.id 
              AND ptm.tag_id IN (SELECT tag_id FROM solved_tags)
            )
            OR EXISTS (
              SELECT 1 FROM problems.company_problem_mapping cpm
              WHERE cpm.problem_id = p.id
              AND cpm.company_id IN (SELECT company_id FROM solved_companies)
            )
          )
        ORDER BY p.acceptance_rate DESC, p.total_submissions DESC
        LIMIT $2
      `;

      const result = await query(preferencesQuery, [solvedProblemIds, limit]);
      return result.rows.map((row: any) => mapProblemRowToProblem(row as ProblemRow));
    } catch (error: any) {
      logger.error('Get recommended for user error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get recommended problems',
      };
    }
  }
}

export const searchService = new SearchService();

