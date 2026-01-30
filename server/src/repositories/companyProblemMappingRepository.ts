/**
 * Company Problem Mapping Repository - Data Access Layer
 * 
 * Direct PostgreSQL queries for problems.company_problem_mapping table
 */

import { query } from '@/config/database';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { Company, Problem } from '@/types/problems';
import { mapCompanyRowToCompany, mapProblemRowToProblem } from '@/models/Problem';

class CompanyProblemMappingRepository {
  /**
   * Get companies by problem ID
   */
  async getCompaniesByProblemId(problemId: string): Promise<Company[]> {
    try {
      const result = await query(
        `SELECT c.* FROM problems.companies c
         INNER JOIN problems.company_problem_mapping cpm ON c.id = cpm.company_id
         WHERE cpm.problem_id = $1
         ORDER BY cpm.frequency_rank ASC NULLS LAST, c.company_name ASC`,
        [problemId]
      );

      return result.rows.map((row) => mapCompanyRowToCompany(row));
    } catch (error: any) {
      logger.error('Get companies by problem ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch companies',
      };
    }
  }

  /**
   * Get problems by company ID
   */
  async getProblemsByCompanyId(companyId: string): Promise<Problem[]> {
    try {
      const result = await query(
        `SELECT p.* FROM problems.problems p
         INNER JOIN problems.company_problem_mapping cpm ON p.id = cpm.problem_id
         WHERE cpm.company_id = $1 AND p.status = 'published'
         ORDER BY cpm.frequency_rank ASC NULLS LAST, p.problem_title ASC`,
        [companyId]
      );

      return result.rows.map((row) => mapProblemRowToProblem(row));
    } catch (error: any) {
      logger.error('Get problems by company ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch problems',
      };
    }
  }

  /**
   * Add company to problem
   */
  async addCompanyToProblem(
    problemId: string,
    companyId: string,
    frequencyRank?: number,
    isRecent?: boolean
  ): Promise<void> {
    try {
      await query(
        `INSERT INTO problems.company_problem_mapping 
         (company_id, problem_id, frequency_rank, is_recent)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (company_id, problem_id) 
         DO UPDATE SET 
           frequency_rank = COALESCE(EXCLUDED.frequency_rank, company_problem_mapping.frequency_rank),
           is_recent = COALESCE(EXCLUDED.is_recent, company_problem_mapping.is_recent)`,
        [companyId, problemId, frequencyRank || null, isRecent || false]
      );
    } catch (error: any) {
      logger.error('Add company to problem error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to add company to problem',
      };
    }
  }

  /**
   * Get problem IDs by company ID
   */
  async getProblemIdsByCompanyId(companyId: string): Promise<string[]> {
    try {
      const result = await query(
        `SELECT problem_id 
        FROM problems.company_problem_mapping 
        WHERE company_id = $1
        ORDER BY frequency_rank ASC NULLS LAST`,
        [companyId]
      );

      return result.rows.map(row => row.problem_id);
    } catch (error: any) {
      logger.error('Get problem IDs by company ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch problem IDs',
      };
    }
  }

  /**
   * Remove company from problem
   */
  async removeCompanyFromProblem(problemId: string, companyId: string): Promise<void> {
    try {
      await query(
        `DELETE FROM problems.company_problem_mapping 
         WHERE problem_id = $1 AND company_id = $2`,
        [problemId, companyId]
      );
    } catch (error: any) {
      logger.error('Remove company from problem error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to remove company from problem',
      };
    }
  }
}

export const companyProblemMappingRepository = new CompanyProblemMappingRepository();

