// Authentication related types

import { UserRole } from './common';

export interface LoginCredentials {
  identifier: string; // username or email (as per guide)
  password: string;
  rememberMe?: boolean;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  displayName?: string;
  phone?: string;
  companyName?: string; // For admin accounts
  accountType?: 'student' | 'admin' | 'personal' | 'business' | 'enterprise';
}

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  avatar?: string;
  isEmailVerified?: boolean; // From old schema
  emailVerified?: boolean; // From new usersSchema
  lastLoginAt?: string;
  accountType?: 'student' | 'admin' | 'personal' | 'business' | 'enterprise';
  accountStatus?: string;
  profileImageUrl?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface AuthState {
  user: AuthUser | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface PasswordResetRequest {
  email: string;
}

export interface PasswordResetConfirm {
  token: string;
  password: string;
  confirmPassword: string;
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

