/**
 * User Model Layer
 * 
 * This module provides transformation functions between:
 * - Database Row Format (snake_case) ← Raw PostgreSQL results
 * - Application Type Format (camelCase) ← TypeScript interfaces
 * 
 * Architecture: Repository (Raw SQL) → Model (Transform) → Service/Business Logic
 * 
 * Benefits:
 * - Raw Queries: Full SQL control, performance, flexibility
 * - Model Layer: Clean type-safe transformations, validation
 * - Separation: Database structure vs Application structure
 */

import { User as IUser, UserPreferences } from '@/types/user';
import { UserRole } from '@/types/common';

/**
 * Database Row Type - matches PostgreSQL table structure (snake_case)
 */
export interface UserRow {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  password: string;
  role: string;
  avatar: string | null;
  is_email_verified: boolean;
  is_active: boolean;
  last_login_at: Date | null;
  preferences: string | UserPreferences; // Can be JSON string or parsed object
  created_at: Date;
  updated_at: Date;
}

/**
 * Map database row (snake_case) to User type (camelCase)
 * Handles JSON parsing, type conversion, and data normalization
 * 
 * @param row - Raw database row from PostgreSQL
 * @returns Transformed User object with camelCase properties
 */
export const mapRowToUser = (row: UserRow): IUser => {
  // Parse preferences if stored as JSON string
  let preferences: UserPreferences;
  if (typeof row.preferences === 'string') {
    try {
      preferences = JSON.parse(row.preferences);
    } catch (error) {
      // Fallback to default preferences if parsing fails
      preferences = {
        theme: 'light',
        language: 'en',
        timezone: 'UTC',
        notifications: {
          email: true,
          push: true,
          sms: false,
          marketing: false,
        },
      };
    }
  } else {
    preferences = row.preferences as UserPreferences;
  }

  // Ensure theme is valid ('light' | 'dark')
  const theme = preferences.theme === 'dark' ? 'dark' : 'light';

  // Transform snake_case to camelCase
  return {
    id: row.id,
    email: row.email,
    firstName: row.first_name,
    lastName: row.last_name,
    role: row.role as UserRole,
    avatar: row.avatar || undefined,
    isEmailVerified: row.is_email_verified,
    isActive: row.is_active,
    lastLoginAt: row.last_login_at || undefined,
    preferences: {
      ...preferences,
      theme: theme as 'light' | 'dark',
    },
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

/**
 * Map multiple database rows to User types
 * 
 * @param rows - Array of raw database rows
 * @returns Array of transformed User objects
 */
export const mapRowsToUsers = (rows: UserRow[]): IUser[] => {
  return rows.map(mapRowToUser);
};

/**
 * Map User data (camelCase) to database row format (snake_case)
 * Used when inserting or updating data
 * 
 * @param user - User data with optional password field
 * @returns Object with snake_case keys ready for SQL query
 */
export const mapUserToRow = (user: Partial<IUser> & { password?: string }): Partial<UserRow> => {
  const row: Partial<UserRow> = {};

  if (user.email !== undefined) row.email = user.email;
  if (user.firstName !== undefined) row.first_name = user.firstName;
  if (user.lastName !== undefined) row.last_name = user.lastName;
  if (user.password !== undefined) row.password = user.password;
  if (user.role !== undefined) row.role = user.role;
  if (user.avatar !== undefined) row.avatar = user.avatar || null;
  if (user.isEmailVerified !== undefined) row.is_email_verified = user.isEmailVerified;
  if (user.isActive !== undefined) row.is_active = user.isActive;
  if (user.lastLoginAt !== undefined) row.last_login_at = user.lastLoginAt || null;
  
  // Stringify preferences object to JSON
  if (user.preferences !== undefined) {
    row.preferences = JSON.stringify(user.preferences);
  }

  return row;
};

/**
 * Remove sensitive fields (like password) from User object
 * Use this before returning user data to API responses
 * 
 * @param user - User object that may contain password
 * @returns User object without password field
 */
export const sanitizeUser = (user: IUser & { password?: string }): IUser => {
  const sanitized = { ...user };
  delete (sanitized as any).password;
  return sanitized;
};
