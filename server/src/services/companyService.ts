/**
 * Company Service - Business Logic Layer
 * 
 * Handles company-wise question sets and statistics
 */

import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { companyRepository } from '@/repositories/companyRepository';
import { companyProblemMappingRepository } from '@/repositories/companyProblemMappingRepository';
import { problemRepository } from '@/repositories/problemRepository';
import { userProblemStatusRepository } from '@/repositories/userProblemStatusRepository';
import { submissionRepository } from '@/repositories/submissionRepository';
import { query } from '@/config/database';
import { Company, Problem } from '@/types/problems';
import { CompanyStats, CompanyProgress } from '@/types/companies';

class CompanyService {
  /**
   * Get all companies
   */
  async getAllCompanies(): Promise<Company[]> {
    try {
      return await companyRepository.getAll();
    } catch (error: any) {
      logger.error('Get all companies error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch companies',
      };
    }
  }

  /**
   * Get company by ID
   */
  async getCompanyById(id: string): Promise<Company> {
    try {
      const company = await companyRepository.getById(id);
      if (!company) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Company not found',
        };
      }
      return company;
    } catch (error: any) {
      logger.error('Get company by ID error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch company',
      };
    }
  }

  /**
   * Get problems for a company
   */
  async getCompanyProblems(companyId: string): Promise<Problem[]> {
    try {
      // Verify company exists
      const company = await companyRepository.getById(companyId);
      if (!company) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Company not found',
        };
      }

      // Get problem IDs for this company
      const problemIds = await companyProblemMappingRepository.getProblemIdsByCompanyId(companyId);
      
      // Get full problem details
      const problems: Problem[] = [];
      for (const problemId of problemIds) {
        const problem = await problemRepository.getById(problemId);
        if (problem && problem.status === 'published') {
          problems.push(problem);
        }
      }

      return problems;
    } catch (error: any) {
      logger.error('Get company problems error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch company problems',
      };
    }
  }

  /**
   * Get user statistics for a company
   */
  async getCompanyStats(userId: string, companyId: string): Promise<CompanyStats> {
    try {
      // Get company info
      const company = await companyRepository.getById(companyId);
      if (!company) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Company not found',
        };
      }

      // Get all problems for this company
      const companyProblems = await this.getCompanyProblems(companyId);
      const totalProblems = companyProblems.length;
      const problemIds = new Set(companyProblems.map(p => p.id));

      // Get user problem statuses
      const userStatuses = await userProblemStatusRepository.getByUserId(userId);
      const companyStatuses = userStatuses.filter(status => problemIds.has(status.problemId));

      // Calculate solved, attempted, not started
      const problemsSolved = companyStatuses.filter(s => s.status === 'solved').length;
      const problemsAttempted = companyStatuses.filter(s => s.status === 'attempted' || s.status === 'solved').length;
      const problemsNotStarted = totalProblems - problemsAttempted;

      // Calculate accuracy
      const accuracy = problemsAttempted > 0 ? (problemsSolved / problemsAttempted) * 100 : 0;

      // Calculate difficulty distribution
      const difficultyDistribution = await this.calculateDifficultyDistribution(companyProblems, companyStatuses);

      // Get most frequent problems (problems asked most often in interviews)
      const mostFrequentProblems = await this.getMostFrequentProblems(companyId, companyProblems);

      // Calculate completion percentage
      const completionPercentage = totalProblems > 0 ? (problemsSolved / totalProblems) * 100 : 0;

      return {
        companyId: company.id,
        companyName: company.companyName,
        totalProblems,
        problemsSolved,
        problemsAttempted,
        problemsNotStarted,
        accuracy: Math.round(accuracy * 100) / 100,
        difficultyDistribution,
        mostFrequentProblems,
        completionPercentage: Math.round(completionPercentage * 100) / 100,
      };
    } catch (error: any) {
      logger.error('Get company stats error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch company stats',
      };
    }
  }

  /**
   * Get user progress for a company
   */
  async getCompanyProgress(userId: string, companyId: string): Promise<CompanyProgress> {
    try {
      // Get company info
      const company = await companyRepository.getById(companyId);
      if (!company) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Company not found',
        };
      }

      // Get all problems for this company
      const companyProblems = await this.getCompanyProblems(companyId);
      const totalProblems = companyProblems.length;
      const problemIds = new Set(companyProblems.map(p => p.id));

      // Get user problem statuses
      const userStatuses = await userProblemStatusRepository.getByUserId(userId);
      const companyStatuses = userStatuses.filter(status => problemIds.has(status.problemId));

      // Calculate counts
      const problemsSolved = companyStatuses.filter(s => s.status === 'solved').length;
      const problemsAttempted = companyStatuses.filter(s => s.status === 'attempted' || s.status === 'solved').length;
      const problemsNotStarted = totalProblems - problemsAttempted;

      // Calculate completion percentage
      const completionPercentage = totalProblems > 0 ? (problemsSolved / totalProblems) * 100 : 0;

      // Get last activity date
      const lastActivityDate = companyStatuses.length > 0
        ? new Date(Math.max(...companyStatuses.map(s => new Date(s.updatedAt).getTime())))
        : null;

      // Get recent problems (problems solved in last 7 days)
      const recentProblems = await this.getRecentProblems(userId, problemIds);

      // Get recommended problems (unsolved problems, sorted by frequency)
      const solvedProblemIds = new Set(companyStatuses.filter(s => s.status === 'solved').map(s => s.problemId));
      const unsolvedProblems = companyProblems.filter(p => !solvedProblemIds.has(p.id));
      const recommendedProblems = await this.getRecommendedCompanyProblems(companyId, unsolvedProblems);

      return {
        companyId: company.id,
        companyName: company.companyName,
        totalProblems,
        problemsSolved,
        problemsAttempted,
        problemsNotStarted,
        completionPercentage: Math.round(completionPercentage * 100) / 100,
        lastActivityDate,
        recentProblems,
        recommendedProblems,
      };
    } catch (error: any) {
      logger.error('Get company progress error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch company progress',
      };
    }
  }

  /**
   * Calculate difficulty distribution
   */
  private async calculateDifficultyDistribution(
    problems: Problem[],
    userStatuses: any[]
  ): Promise<CompanyStats['difficultyDistribution']> {
    const distribution = { Easy: 0, Medium: 0, Hard: 0, Expert: 0 };
    const solvedProblemIds = new Set(userStatuses.filter(s => s.status === 'solved').map(s => s.problemId));

    for (const problem of problems) {
      if (solvedProblemIds.has(problem.id)) {
        const difficulty = problem.difficultyLevel;
        if (difficulty in distribution) {
          distribution[difficulty as keyof typeof distribution]++;
        }
      }
    }

    return distribution;
  }

  /**
   * Get most frequent problems (based on frequency in company_problem_mapping)
   */
  private async getMostFrequentProblems(
    companyId: string,
    problems: Problem[]
  ): Promise<CompanyStats['mostFrequentProblems']> {
    try {
      // Get frequency data from company_problem_mapping
      // Note: frequency_rank is lower = more frequent (1 is most frequent)
      const result = await query(
        `SELECT 
          problem_id,
          frequency_rank
        FROM problems.company_problem_mapping
        WHERE company_id = $1
        ORDER BY frequency_rank ASC NULLS LAST
        LIMIT 10`,
        [companyId]
      );

      const frequentProblems: CompanyStats['mostFrequentProblems'] = [];
      for (const row of result.rows) {
        const problem = problems.find(p => p.id === row.problem_id);
        if (problem) {
          // Convert rank to frequency (lower rank = higher frequency)
          // If rank is null, set frequency to 0
          const rank = row.frequency_rank;
          const frequency = rank !== null ? (100 - (rank * 10)) : 0; // Convert rank to frequency score
          frequentProblems.push({
            problemId: problem.id,
            problem,
            frequency: Math.max(0, frequency),
          });
        }
      }

      return frequentProblems;
    } catch (error: any) {
      logger.error('Get most frequent problems error:', error);
      return [];
    }
  }

  /**
   * Get recent problems solved by user
   */
  private async getRecentProblems(userId: string, problemIds: Set<string>): Promise<Problem[]> {
    try {
      const result = await query(
        `SELECT DISTINCT problem_id
        FROM submissions.submissions
        WHERE user_id = $1
          AND problem_id = ANY($2::uuid[])
          AND status = 'accepted'
          AND submitted_at >= NOW() - INTERVAL '7 days'
        ORDER BY submitted_at DESC
        LIMIT 5`,
        [userId, Array.from(problemIds)]
      );

      const recentProblems: Problem[] = [];
      for (const row of result.rows) {
        const problem = await problemRepository.getById(row.problem_id);
        if (problem) {
          recentProblems.push(problem);
        }
      }

      return recentProblems;
    } catch (error: any) {
      logger.error('Get recent problems error:', error);
      return [];
    }
  }

  /**
   * Get recommended company problems (unsolved, sorted by frequency)
   */
  private async getRecommendedCompanyProblems(
    companyId: string,
    unsolvedProblems: Problem[]
  ): Promise<Problem[]> {
    try {
      // Get frequency data for unsolved problems
      const problemIds = unsolvedProblems.map(p => p.id);
      if (problemIds.length === 0) return [];

      const result = await query(
        `SELECT 
          problem_id,
          frequency_rank
        FROM problems.company_problem_mapping
        WHERE company_id = $1
          AND problem_id = ANY($2::uuid[])
        ORDER BY frequency_rank ASC NULLS LAST, problem_id
        LIMIT 10`,
        [companyId, problemIds]
      );

      const recommendedProblems: Problem[] = [];
      const rankMap = new Map<string, number | null>();
      
      for (const row of result.rows) {
        rankMap.set(row.problem_id, row.frequency_rank);
      }

      // Sort by frequency rank (lower rank = higher frequency), then by difficulty
      unsolvedProblems.sort((a, b) => {
        const rankA = rankMap.get(a.id);
        const rankB = rankMap.get(b.id);
        
        // Handle undefined/null ranks (put them at the end)
        if ((rankA === null || rankA === undefined) && (rankB === null || rankB === undefined)) {
          // Both null/undefined, sort by difficulty
        } else if (rankA === null || rankA === undefined) {
          return 1; // A goes after B
        } else if (rankB === null || rankB === undefined) {
          return -1; // A goes before B
        } else if (rankA !== rankB) {
          return rankA - rankB; // Lower rank (more frequent) first
        }
        // If same frequency, sort by difficulty
        const difficultyOrder: Record<'Easy' | 'Medium' | 'Hard' | 'Expert', number> = { 
          Easy: 1, 
          Medium: 2, 
          Hard: 3, 
          Expert: 4 
        };
        const diffA = difficultyOrder[a.difficultyLevel] || 5;
        const diffB = difficultyOrder[b.difficultyLevel] || 5;
        return diffA - diffB;
      });

      return unsolvedProblems.slice(0, 10);
    } catch (error: any) {
      logger.error('Get recommended company problems error:', error);
      return unsolvedProblems.slice(0, 10); // Fallback: return first 10
    }
  }
}

export const companyService = new CompanyService();

