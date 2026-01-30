/**
 * Company Repository - Data Access Layer
 * 
 * Direct PostgreSQL queries for problems.companies table
 */

import { query } from '@/config/database';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import {
  CompanyRow,
  Company,
  CreateCompanyData,
  UpdateCompanyData,
} from '@/types/problems';
import { mapCompanyRowToCompany, generateSlug } from '@/models/Problem';

class CompanyRepository {
  /**
   * Get all companies
   */
  async getAll(): Promise<Company[]> {
    try {
      const result = await query(
        `SELECT * FROM problems.companies 
         WHERE is_active = true
         ORDER BY company_name ASC`,
        []
      );

      return result.rows.map((row) => mapCompanyRowToCompany(row as CompanyRow));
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
  async getById(id: string): Promise<Company | null> {
    try {
      const result = await query(
        `SELECT * FROM problems.companies WHERE id = $1`,
        [id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapCompanyRowToCompany(result.rows[0] as CompanyRow);
    } catch (error: any) {
      logger.error('Get company by ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch company',
      };
    }
  }

  /**
   * Create company
   */
  async create(data: CreateCompanyData): Promise<Company> {
    try {
      const slug = data.companySlug || generateSlug(data.companyName);

      const result = await query(
        `INSERT INTO problems.companies 
         (company_name, company_slug, company_logo_url, company_description, company_type, website_url, is_active)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING *`,
        [
          data.companyName,
          slug,
          data.companyLogoUrl || null,
          data.companyDescription || null,
          data.companyType || null,
          data.websiteUrl || null,
          data.isActive !== undefined ? data.isActive : true,
        ]
      );

      return mapCompanyRowToCompany(result.rows[0] as CompanyRow);
    } catch (error: any) {
      logger.error('Create company error:', error);
      if (error.code === '23505') {
        throw {
          statusCode: HttpStatus.CONFLICT,
          message: 'Company name or slug already exists',
        };
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create company',
      };
    }
  }

  /**
   * Update company
   */
  async update(id: string, data: UpdateCompanyData): Promise<Company> {
    try {
      const updates: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (data.companyName !== undefined) {
        updates.push(`company_name = $${paramIndex++}`);
        values.push(data.companyName);
      }
      if (data.companySlug !== undefined) {
        updates.push(`company_slug = $${paramIndex++}`);
        values.push(data.companySlug);
      }
      if (data.companyLogoUrl !== undefined) {
        updates.push(`company_logo_url = $${paramIndex++}`);
        values.push(data.companyLogoUrl || null);
      }
      if (data.companyDescription !== undefined) {
        updates.push(`company_description = $${paramIndex++}`);
        values.push(data.companyDescription || null);
      }
      if (data.companyType !== undefined) {
        updates.push(`company_type = $${paramIndex++}`);
        values.push(data.companyType || null);
      }
      if (data.websiteUrl !== undefined) {
        updates.push(`website_url = $${paramIndex++}`);
        values.push(data.websiteUrl || null);
      }
      if (data.isActive !== undefined) {
        updates.push(`is_active = $${paramIndex++}`);
        values.push(data.isActive);
      }

      if (updates.length === 0) {
        const existing = await this.getById(id);
        if (!existing) {
          throw {
            statusCode: HttpStatus.NOT_FOUND,
            message: 'Company not found',
          };
        }
        return existing;
      }

      updates.push(`updated_at = CURRENT_TIMESTAMP`);
      values.push(id);

      const result = await query(
        `UPDATE problems.companies 
         SET ${updates.join(', ')}
         WHERE id = $${paramIndex}
         RETURNING *`,
        values
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Company not found',
        };
      }

      return mapCompanyRowToCompany(result.rows[0] as CompanyRow);
    } catch (error: any) {
      logger.error('Update company error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update company',
      };
    }
  }

  /**
   * Soft delete company (set is_active to false)
   */
  async softDelete(id: string): Promise<void> {
    try {
      const result = await query(
        `UPDATE problems.companies 
         SET is_active = false, updated_at = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [id]
      );

      if (result.rowCount === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Company not found',
        };
      }
    } catch (error: any) {
      logger.error('Soft delete company error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to delete company',
      };
    }
  }
}

export const companyRepository = new CompanyRepository();



