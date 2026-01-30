/**
 * Types for users schema (3 tables structure)
 */

// ============================================================================
// Users Credentials Types
// ============================================================================

export interface UserCredentialsRow {
  id: string;
  username: string;
  password_hash: string;
  email: string;
  password_changed_at: Date;
  is_password_temporary: boolean;
  password_expires_at: Date | null;
  failed_login_attempts: number;
  account_locked_until: Date | null;
  last_password_reset_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface UserCredentials {
  id: string;
  username: string;
  email: string;
  passwordChangedAt: Date;
  isPasswordTemporary: boolean;
  passwordExpiresAt?: Date;
  failedLoginAttempts: number;
  accountLockedUntil?: Date;
  lastPasswordResetAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateCredentialsData {
  username: string;
  password: string;
  email: string;
}

// ============================================================================
// Users Account Info Types
// ============================================================================

export interface UserAccountInfoRow {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  display_name: string | null;
  phone: string | null;
  date_of_birth: Date | null;
  gender: string | null;
  country: string | null;
  city: string | null;
  address: string | null;
  profile_image_url: string | null;
  bio: string | null;
  website_url: string | null;
  account_type: 'student' | 'admin' | 'personal' | 'business' | 'enterprise';
  account_status: 'active' | 'suspended' | 'deleted' | 'pending';
  email_verified: boolean;
  phone_verified: boolean;
  account_created_at: Date;
  account_activated_at: Date | null;
  account_deactivated_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface UserAccountInfo {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  displayName?: string;
  phone?: string;
  dateOfBirth?: Date;
  gender?: string;
  country?: string;
  city?: string;
  address?: string;
  profileImageUrl?: string;
  bio?: string;
  websiteUrl?: string;
  accountType: 'student' | 'admin' | 'personal' | 'business' | 'enterprise';
  accountStatus: 'active' | 'suspended' | 'deleted' | 'pending';
  emailVerified: boolean;
  phoneVerified: boolean;
  accountCreatedAt: Date;
  accountActivatedAt?: Date;
  accountDeactivatedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateAccountInfoData {
  userId: string;
  firstName: string;
  lastName: string;
  displayName?: string;
  phone?: string;
  dateOfBirth?: Date;
  gender?: string;
  country?: string;
  city?: string;
  address?: string;
  accountType?: 'student' | 'admin' | 'personal' | 'business' | 'enterprise';
}

export interface UpdateAccountInfoData {
  firstName?: string;
  lastName?: string;
  displayName?: string;
  phone?: string;
  dateOfBirth?: Date;
  gender?: string;
  country?: string;
  city?: string;
  address?: string;
  bio?: string;
  websiteUrl?: string;
  profileImageUrl?: string;
  accountStatus?: 'active' | 'suspended' | 'deleted' | 'pending';
  accountType?: 'student' | 'admin' | 'personal' | 'business' | 'enterprise';
}

// ============================================================================
// Users Logging Details Types
// ============================================================================

export interface UserLoggingDetailsRow {
  id: string;
  user_id: string;
  login_at: Date;
  logout_at: Date | null;
  ip_address: string | null;
  user_agent: string | null;
  device_type: 'desktop' | 'mobile' | 'tablet' | 'unknown';
  browser: string | null;
  operating_system: string | null;
  location_country: string | null;
  location_city: string | null;
  session_token: string | null;
  refresh_token: string | null;
  login_status: 'success' | 'failed' | 'blocked' | 'expired';
  failure_reason: string | null;
  login_method: 'password' | 'oauth' | 'magic_link' | 'biometric' | '2fa' | 'sso';
  duration_minutes: number | null;
  created_at: Date;
}

export interface UserLoggingDetails {
  id: string;
  userId: string;
  loginAt: Date;
  logoutAt?: Date;
  ipAddress?: string;
  userAgent?: string;
  deviceType: 'desktop' | 'mobile' | 'tablet' | 'unknown';
  browser?: string;
  operatingSystem?: string;
  locationCountry?: string;
  locationCity?: string;
  sessionToken?: string;
  refreshToken?: string;
  loginStatus: 'success' | 'failed' | 'blocked' | 'expired';
  failureReason?: string;
  loginMethod: 'password' | 'oauth' | 'magic_link' | 'biometric' | '2fa' | 'sso';
  durationMinutes?: number;
  createdAt: Date;
}

export interface CreateLoggingDetailsData {
  userId: string;
  ipAddress?: string;
  userAgent?: string;
  deviceType?: 'desktop' | 'mobile' | 'tablet' | 'unknown';
  browser?: string;
  operatingSystem?: string;
  locationCountry?: string;
  locationCity?: string;
  sessionToken?: string;
  refreshToken?: string;
  loginStatus: 'success' | 'failed' | 'blocked' | 'expired';
  failureReason?: string;
  loginMethod?: 'password' | 'oauth' | 'magic_link' | 'biometric' | '2fa' | 'sso';
}

// ============================================================================
// Combined User Types (for API responses)
// ============================================================================

export interface CompleteUser {
  credentials: UserCredentials;
  accountInfo: UserAccountInfo;
  lastLogin?: UserLoggingDetails;
}

export interface LoginResponse {
  user: CompleteUser;
  accessToken: string;
  refreshToken: string;
}

export interface CreateAccountRequest {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  displayName?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  country?: string;
  city?: string;
  address?: string;
  companyName?: string; // For admin accounts
  accountType?: 'student' | 'admin' | 'personal' | 'business' | 'enterprise';
}






