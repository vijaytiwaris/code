/**
 * Companies Repository - Data Access Layer
 * 
 * Architecture: PostgreSQL + Raw Queries + Model Layer
 * 
 * This layer:
 * - Executes raw SQL queries directly (full control, performance)
 * - Uses Model layer for transformations (snake_case ↔ camelCase)
 * - Handles database-specific errors and logging
 * 
 * Flow: Service → Repository (Raw SQL) → Model (Transform) → Service
 */

import { query } from '@/config/database';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

export interface CreateCompanyData {
  userId: string;
  companyName: string;
  companySlug?: string;
  logoUrl?: string;
  coverImageUrl?: string;
  description?: string;
  shortDescription?: string;
  industry?: string;
  companySize?: 'startup' | 'small' | 'medium' | 'large' | 'enterprise';
  teamSizeMin?: number;
  teamSizeMax?: number;
  websiteUrl?: string;
  foundedYear?: number;
  headquartersLocation?: string;
  officeLocations?: string[];
}

export interface Company {
  id: string;
  userId: string;
  companyName: string;
  companySlug: string | null;
  logoUrl: string | null;
  coverImageUrl: string | null;
  description: string | null;
  shortDescription: string | null;
  industry: string | null;
  companySize: string | null;
  teamSizeMin: number | null;
  teamSizeMax: number | null;
  websiteUrl: string | null;
  foundedYear: number | null;
  headquartersLocation: string | null;
  officeLocations: string[] | null;
  isVerified: boolean;
  verifiedAt: Date | null;
  verifiedBy: string | null;
  subscriptionPlan: string;
  subscriptionExpiresAt: Date | null;
  totalJobsPosted: number;
  totalApplicationsReceived: number;
  companyStatus: string;
  createdAt: Date;
  updatedAt: Date;
}

class CompaniesRepository {
  /**
   * Get company by user ID
   */
  async getByUserId(userId: string): Promise<Company | null> {
    try {
      const result = await query(
        `SELECT * FROM providers.companies WHERE user_id = $1`,
        [userId]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return this.mapRowToCompany(result.rows[0]);
    } catch (error: any) {
      logger.error('Company get by user ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get company',
      };
    }
  }

  /**
   * Create a new company
   */
  async create(data: CreateCompanyData): Promise<Company> {
    try {
      // Generate slug from company name if not provided
      const companySlug = data.companySlug || this.generateSlug(data.companyName);

      const result = await query(
        `INSERT INTO providers.companies (
          user_id, company_name, company_slug, logo_url, cover_image_url,
          description, short_description, industry, company_size,
          team_size_min, team_size_max, website_url, founded_year,
          headquarters_location, office_locations
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
        RETURNING *`,
        [
          data.userId,
          data.companyName,
          companySlug,
          data.logoUrl || null,
          data.coverImageUrl || null,
          data.description || null,
          data.shortDescription || null,
          data.industry || null,
          data.companySize || null,
          data.teamSizeMin || null,
          data.teamSizeMax || null,
          data.websiteUrl || null,
          data.foundedYear || null,
          data.headquartersLocation || null,
          data.officeLocations || [],
        ]
      );

      return this.mapRowToCompany(result.rows[0]);
    } catch (error: any) {
      logger.error('Company creation error:', error);
      if (error.code === '23505') {
        // Unique violation (company_slug already exists)
        throw {
          statusCode: HttpStatus.CONFLICT,
          message: 'Company with this name already exists',
        };
      }
      if (error.code === '23503') {
        // Foreign key violation
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Invalid user ID',
        };
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create company',
      };
    }
  }

  /**
   * Generate URL-friendly slug from company name
   */
  private generateSlug(companyName: string): string {
    return companyName
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '') // Remove special characters
      .replace(/[\s_-]+/g, '-') // Replace spaces and underscores with hyphens
      .replace(/^-+|-+$/g, '') // Remove leading/trailing hyphens
      .substring(0, 300); // Limit length
  }

  /**
   * Map database row to Company object
   */
  private mapRowToCompany(row: any): Company {
    return {
      id: row.id,
      userId: row.user_id,
      companyName: row.company_name,
      companySlug: row.company_slug,
      logoUrl: row.logo_url,
      coverImageUrl: row.cover_image_url,
      description: row.description,
      shortDescription: row.short_description,
      industry: row.industry,
      companySize: row.company_size,
      teamSizeMin: row.team_size_min,
      teamSizeMax: row.team_size_max,
      websiteUrl: row.website_url,
      foundedYear: row.founded_year,
      headquartersLocation: row.headquarters_location,
      officeLocations: row.office_locations || [],
      isVerified: row.is_verified || false,
      verifiedAt: row.verified_at ? new Date(row.verified_at) : null,
      verifiedBy: row.verified_by,
      subscriptionPlan: row.subscription_plan || 'free',
      subscriptionExpiresAt: row.subscription_expires_at ? new Date(row.subscription_expires_at) : null,
      totalJobsPosted: row.total_jobs_posted || 0,
      totalApplicationsReceived: row.total_applications_received || 0,
      companyStatus: row.company_status || 'active',
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }
}

export const companiesRepository = new CompaniesRepository();

