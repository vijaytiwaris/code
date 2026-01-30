/**
 * User Preferences Repository - Data Access Layer
 * 
 * Handles data access for users.user_preferences table
 */

import { query } from '@/config/database';
import { UserPreferences, UpdatePreferencesData } from '@/types/profile';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class UserPreferencesRepository {
  /**
   * Get preferences by user ID
   */
  async getByUserId(userId: string): Promise<UserPreferences | null> {
    try {
      const result = await query(
        `SELECT * FROM users.user_preferences WHERE user_id = $1`,
        [userId]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return this.mapRowToUserPreferences(result.rows[0]);
    } catch (error: any) {
      logger.error('Get preferences by user ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch preferences',
      };
    }
  }

  /**
   * Create or update preferences
   */
  async createOrUpdate(userId: string, data: UpdatePreferencesData): Promise<UserPreferences> {
    try {
      // Check if preferences exist
      const existing = await this.getByUserId(userId);

      if (existing) {
        // Update existing preferences
        const updateRow = this.mapUpdateDataToRow(data);
        const setClause: string[] = [];
        const values: any[] = [];
        let paramIndex = 1;

        Object.entries(updateRow).forEach(([key, value]) => {
          if (value !== undefined) {
            setClause.push(`${key} = $${paramIndex}`);
            values.push(value);
            paramIndex++;
          }
        });

        if (setClause.length === 0) {
          return existing;
        }

        setClause.push(`updated_at = CURRENT_TIMESTAMP`);
        values.push(userId);

        const result = await query(
          `UPDATE users.user_preferences
          SET ${setClause.join(', ')}
          WHERE user_id = $${paramIndex}
          RETURNING *`,
          values
        );

        return this.mapRowToUserPreferences(result.rows[0]);
      } else {
        // Create new preferences with defaults
        const defaultData = {
          theme: data.theme || 'light',
          languagePreference: data.languagePreference || 'en',
          editorSettings: {
            fontSize: data.editorSettings?.fontSize || 14,
            theme: data.editorSettings?.theme || 'default',
            tabSize: data.editorSettings?.tabSize || 4,
            wordWrap: data.editorSettings?.wordWrap !== undefined ? data.editorSettings.wordWrap : true,
            lineNumbers: data.editorSettings?.lineNumbers !== undefined ? data.editorSettings.lineNumbers : true,
            autoComplete: data.editorSettings?.autoComplete !== undefined ? data.editorSettings.autoComplete : true,
            autoSave: data.editorSettings?.autoSave !== undefined ? data.editorSettings.autoSave : true,
            autoSaveInterval: data.editorSettings?.autoSaveInterval || 30,
          },
          timezone: data.timezone || 'UTC',
          dateFormat: data.dateFormat || 'YYYY-MM-DD',
          timeFormat: data.timeFormat || '24h',
        };

        const result = await query(
          `INSERT INTO users.user_preferences (
            user_id, theme, language_preference,
            editor_font_size, editor_theme, editor_tab_size,
            editor_word_wrap, editor_line_numbers, editor_auto_complete,
            editor_auto_save, editor_auto_save_interval,
            timezone, date_format, time_format
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
          RETURNING *`,
          [
            userId,
            defaultData.theme,
            defaultData.languagePreference,
            defaultData.editorSettings.fontSize,
            defaultData.editorSettings.theme,
            defaultData.editorSettings.tabSize,
            defaultData.editorSettings.wordWrap,
            defaultData.editorSettings.lineNumbers,
            defaultData.editorSettings.autoComplete,
            defaultData.editorSettings.autoSave,
            defaultData.editorSettings.autoSaveInterval,
            defaultData.timezone,
            defaultData.dateFormat,
            defaultData.timeFormat,
          ]
        );

        return this.mapRowToUserPreferences(result.rows[0]);
      }
    } catch (error: any) {
      logger.error('Create or update preferences error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to save preferences',
      };
    }
  }

  // ============================================================================
  // Mappers
  // ============================================================================

  private mapRowToUserPreferences(row: any): UserPreferences {
    return {
      id: row.id,
      userId: row.user_id,
      theme: row.theme as any,
      languagePreference: row.language_preference,
      editorSettings: {
        fontSize: row.editor_font_size,
        theme: row.editor_theme,
        tabSize: row.editor_tab_size,
        wordWrap: row.editor_word_wrap,
        lineNumbers: row.editor_line_numbers,
        autoComplete: row.editor_auto_complete,
        autoSave: row.editor_auto_save,
        autoSaveInterval: row.editor_auto_save_interval,
      },
      timezone: row.timezone,
      dateFormat: row.date_format,
      timeFormat: row.time_format as any,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  private mapUpdateDataToRow(data: UpdatePreferencesData): Partial<any> {
    const row: any = {};

    if (data.theme !== undefined) row.theme = data.theme;
    if (data.languagePreference !== undefined) row.language_preference = data.languagePreference;
    if (data.editorSettings) {
      if (data.editorSettings.fontSize !== undefined) row.editor_font_size = data.editorSettings.fontSize;
      if (data.editorSettings.theme !== undefined) row.editor_theme = data.editorSettings.theme;
      if (data.editorSettings.tabSize !== undefined) row.editor_tab_size = data.editorSettings.tabSize;
      if (data.editorSettings.wordWrap !== undefined) row.editor_word_wrap = data.editorSettings.wordWrap;
      if (data.editorSettings.lineNumbers !== undefined) row.editor_line_numbers = data.editorSettings.lineNumbers;
      if (data.editorSettings.autoComplete !== undefined) row.editor_auto_complete = data.editorSettings.autoComplete;
      if (data.editorSettings.autoSave !== undefined) row.editor_auto_save = data.editorSettings.autoSave;
      if (data.editorSettings.autoSaveInterval !== undefined) row.editor_auto_save_interval = data.editorSettings.autoSaveInterval;
    }
    if (data.timezone !== undefined) row.timezone = data.timezone;
    if (data.dateFormat !== undefined) row.date_format = data.dateFormat;
    if (data.timeFormat !== undefined) row.time_format = data.timeFormat;

    return row;
  }
}

export const userPreferencesRepository = new UserPreferencesRepository();



