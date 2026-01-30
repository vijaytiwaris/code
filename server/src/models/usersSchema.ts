/**
 * Users Schema Model Layer
 * 
 * Transformation functions for 3 tables in users schema:
 * - users_credentials
 * - users_account_info  
 * - users_logging_details
 * 
 * Converts: Database Row (snake_case) ↔ Application Type (camelCase)
 */

import {
  UserCredentialsRow,
  UserCredentials,
  UserAccountInfoRow,
  UserAccountInfo,
  UserLoggingDetailsRow,
  UserLoggingDetails,
  CreateAccountInfoData,
  UpdateAccountInfoData,
} from '@/types/usersSchema';

// ============================================================================
// Users Credentials Mappers
// ============================================================================

export const mapCredentialsRowToCredentials = (row: UserCredentialsRow): UserCredentials => {
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    passwordChangedAt: row.password_changed_at,
    isPasswordTemporary: row.is_password_temporary,
    passwordExpiresAt: row.password_expires_at || undefined,
    failedLoginAttempts: row.failed_login_attempts,
    accountLockedUntil: row.account_locked_until || undefined,
    lastPasswordResetAt: row.last_password_reset_at || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

// ============================================================================
// Users Account Info Mappers
// ============================================================================

export const mapAccountInfoRowToAccountInfo = (row: UserAccountInfoRow): UserAccountInfo => {
  return {
    id: row.id,
    userId: row.user_id,
    firstName: row.first_name,
    lastName: row.last_name,
    displayName: row.display_name || undefined,
    phone: row.phone || undefined,
    dateOfBirth: row.date_of_birth || undefined,
    gender: row.gender || undefined,
    country: row.country || undefined,
    city: row.city || undefined,
    address: row.address || undefined,
    profileImageUrl: row.profile_image_url || undefined,
    bio: row.bio || undefined,
    websiteUrl: row.website_url || undefined,
    accountType: row.account_type,
    accountStatus: row.account_status,
    emailVerified: row.email_verified,
    phoneVerified: row.phone_verified,
    accountCreatedAt: row.account_created_at,
    accountActivatedAt: row.account_activated_at || undefined,
    accountDeactivatedAt: row.account_deactivated_at || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

export const mapAccountInfoToRow = (data: CreateAccountInfoData): Partial<UserAccountInfoRow> => {
  return {
    user_id: data.userId,
    first_name: data.firstName,
    last_name: data.lastName,
    display_name: data.displayName || null,
    phone: data.phone || null,
    date_of_birth: data.dateOfBirth || null,
    gender: data.gender || null,
    country: data.country || null,
    city: data.city || null,
    address: data.address || null,
    account_type: data.accountType || 'student',
  };
};

export const mapUpdateAccountInfoToRow = (data: UpdateAccountInfoData): Partial<UserAccountInfoRow> => {
  const row: Partial<UserAccountInfoRow> = {};
  
  if (data.firstName !== undefined) row.first_name = data.firstName;
  if (data.lastName !== undefined) row.last_name = data.lastName;
  if (data.displayName !== undefined) row.display_name = data.displayName || null;
  if (data.phone !== undefined) row.phone = data.phone || null;
  if (data.dateOfBirth !== undefined) row.date_of_birth = data.dateOfBirth || null;
  if (data.gender !== undefined) row.gender = data.gender || null;
  if (data.country !== undefined) row.country = data.country || null;
  if (data.city !== undefined) row.city = data.city || null;
  if (data.address !== undefined) row.address = data.address || null;
  if (data.bio !== undefined) row.bio = data.bio || null;
  if (data.websiteUrl !== undefined) row.website_url = data.websiteUrl || null;
  if (data.profileImageUrl !== undefined) row.profile_image_url = data.profileImageUrl || null;
  if (data.accountStatus !== undefined) row.account_status = data.accountStatus;
  if (data.accountType !== undefined) row.account_type = data.accountType;
  
  return row;
};

// ============================================================================
// Users Logging Details Mappers
// ============================================================================

export const mapLoggingDetailsRowToLoggingDetails = (row: UserLoggingDetailsRow): UserLoggingDetails => {
  return {
    id: row.id,
    userId: row.user_id,
    loginAt: row.login_at,
    logoutAt: row.logout_at || undefined,
    ipAddress: row.ip_address || undefined,
    userAgent: row.user_agent || undefined,
    deviceType: row.device_type,
    browser: row.browser || undefined,
    operatingSystem: row.operating_system || undefined,
    locationCountry: row.location_country || undefined,
    locationCity: row.location_city || undefined,
    sessionToken: row.session_token || undefined,
    refreshToken: row.refresh_token || undefined,
    loginStatus: row.login_status,
    failureReason: row.failure_reason || undefined,
    loginMethod: row.login_method,
    durationMinutes: row.duration_minutes || undefined,
    createdAt: row.created_at,
  };
};






