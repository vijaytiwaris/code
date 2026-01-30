/**
 * Problem Category Repository - Data Access Layer
 * 
 * Direct PostgreSQL queries for problems.problem_categories table
 */

import { query } from '@/config/database';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import {
  ProblemCategoryRow,
  ProblemCategory,
  CreateCategoryData,
  UpdateCategoryData,
} from '@/types/problems';
import { mapCategoryRowToCategory, generateSlug } from '@/models/Problem';

class ProblemCategoryRepository {
  /**
   * Get all categories
   */
  async getAll(): Promise<ProblemCategory[]> {
    try {
      const result = await query(
        `SELECT * FROM problems.problem_categories 
         WHERE is_active = true
         ORDER BY display_order ASC, category_name ASC`,
        []
      );

      return result.rows.map((row) => mapCategoryRowToCategory(row as ProblemCategoryRow));
    } catch (error: any) {
      logger.error('Get all categories error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch categories',
      };
    }
  }

  /**
   * Get category by ID
   */
  async getById(id: string): Promise<ProblemCategory | null> {
    try {
      const result = await query(
        `SELECT * FROM problems.problem_categories 
         WHERE id = $1`,
        [id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapCategoryRowToCategory(result.rows[0] as ProblemCategoryRow);
    } catch (error: any) {
      logger.error('Get category by ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch category',
      };
    }
  }

  /**
   * Create category
   */
  async create(data: CreateCategoryData): Promise<ProblemCategory> {
    try {
      const slug = data.categorySlug || generateSlug(data.categoryName);

      const result = await query(
        `INSERT INTO problems.problem_categories 
         (category_name, category_slug, description, icon_url, display_order, is_active)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [
          data.categoryName,
          slug,
          data.description || null,
          data.iconUrl || null,
          data.displayOrder || 0,
          data.isActive !== undefined ? data.isActive : true,
        ]
      );

      return mapCategoryRowToCategory(result.rows[0] as ProblemCategoryRow);
    } catch (error: any) {
      logger.error('Create category error:', error);
      if (error.code === '23505') {
        // Unique violation
        throw {
          statusCode: HttpStatus.CONFLICT,
          message: 'Category name or slug already exists',
        };
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create category',
      };
    }
  }

  /**
   * Update category
   */
  async update(id: string, data: UpdateCategoryData): Promise<ProblemCategory> {
    try {
      const updates: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (data.categoryName !== undefined) {
        updates.push(`category_name = $${paramIndex++}`);
        values.push(data.categoryName);
      }
      if (data.categorySlug !== undefined) {
        updates.push(`category_slug = $${paramIndex++}`);
        values.push(data.categorySlug);
      }
      if (data.description !== undefined) {
        updates.push(`description = $${paramIndex++}`);
        values.push(data.description || null);
      }
      if (data.iconUrl !== undefined) {
        updates.push(`icon_url = $${paramIndex++}`);
        values.push(data.iconUrl || null);
      }
      if (data.displayOrder !== undefined) {
        updates.push(`display_order = $${paramIndex++}`);
        values.push(data.displayOrder);
      }
      if (data.isActive !== undefined) {
        updates.push(`is_active = $${paramIndex++}`);
        values.push(data.isActive);
      }

      if (updates.length === 0) {
        // No updates, return existing
        const existing = await this.getById(id);
        if (!existing) {
          throw {
            statusCode: HttpStatus.NOT_FOUND,
            message: 'Category not found',
          };
        }
        return existing;
      }

      updates.push(`updated_at = CURRENT_TIMESTAMP`);
      values.push(id);

      const result = await query(
        `UPDATE problems.problem_categories 
         SET ${updates.join(', ')}
         WHERE id = $${paramIndex}
         RETURNING *`,
        values
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Category not found',
        };
      }

      return mapCategoryRowToCategory(result.rows[0] as ProblemCategoryRow);
    } catch (error: any) {
      logger.error('Update category error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update category',
      };
    }
  }

  /**
   * Soft delete category (set is_active to false)
   */
  async softDelete(id: string): Promise<void> {
    try {
      const result = await query(
        `UPDATE problems.problem_categories 
         SET is_active = false, updated_at = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [id]
      );

      if (result.rowCount === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Category not found',
        };
      }
    } catch (error: any) {
      logger.error('Soft delete category error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to delete category',
      };
    }
  }
}

export const problemCategoryRepository = new ProblemCategoryRepository();

