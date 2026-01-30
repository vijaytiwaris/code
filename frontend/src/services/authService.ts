// Authentication service
// Following Phase 1 React Integration Guide

import { apiService } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import { 
  LoginCredentials, 
  RegisterData, 
  AuthUser,
  PasswordResetRequest,
} from '@/types/auth';
import { ApiResponse } from '@/types/api';

class AuthService {
  /**
   * Login user
   * POST /api/users/login
   */
  async login(credentials: LoginCredentials): Promise<ApiResponse<{ user: AuthUser; accessToken: string; refreshToken: string }>> {
    return apiService.post(API_ENDPOINTS.USERS.LOGIN, credentials);
  }

  /**
   * Register user (Create Account)
   * POST /api/users/create-account
   * Note: Server returns user only (no tokens), user needs to verify email first
   */
  async register(userData: RegisterData): Promise<ApiResponse<{ user: AuthUser }>> {
    return apiService.post(API_ENDPOINTS.USERS.CREATE_ACCOUNT, userData);
  }

  /**
   * Logout user
   * POST /api/auth/logout
   */
  async logout(refreshToken: string): Promise<ApiResponse<void>> {
    return apiService.post(API_ENDPOINTS.AUTH.LOGOUT, { refreshToken });
  }

  /**
   * Refresh access token
   * POST /api/auth/refresh-token
   */
  async refreshToken(refreshToken: string): Promise<ApiResponse<{ accessToken: string; refreshToken: string }>> {
    return apiService.post(API_ENDPOINTS.AUTH.REFRESH_TOKEN, { refreshToken });
  }

  /**
   * Forgot password
   * POST /api/auth/forgot-password
   */
  async forgotPassword(data: PasswordResetRequest): Promise<ApiResponse<void>> {
    return apiService.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, data);
  }

  /**
   * Reset password
   * POST /api/auth/reset-password
   */
  async resetPassword(token: string, password: string): Promise<ApiResponse<void>> {
    return apiService.post(API_ENDPOINTS.AUTH.RESET_PASSWORD, { token, password });
  }

  /**
   * Verify email
   * POST /api/auth/verify-email
   */
  async verifyEmail(token: string): Promise<ApiResponse<void>> {
    return apiService.post(API_ENDPOINTS.AUTH.VERIFY_EMAIL, { token });
  }

  /**
   * Resend verification email
   * POST /api/auth/resend-verification
   */
  async resendVerification(email: string): Promise<ApiResponse<void>> {
    return apiService.post(API_ENDPOINTS.AUTH.RESEND_VERIFICATION, { email });
  }

  /**
   * Change password (Protected)
   * POST /api/auth/change-password
   */
  async changePassword(currentPassword: string, newPassword: string): Promise<ApiResponse<void>> {
    return apiService.post(API_ENDPOINTS.AUTH.CHANGE_PASSWORD, {
      currentPassword,
      newPassword,
    });
  }

  /**
   * Get user sessions (Protected)
   * GET /api/auth/sessions
   */
  async getSessions(): Promise<ApiResponse<any>> {
    return apiService.get(API_ENDPOINTS.AUTH.SESSIONS);
  }

  /**
   * Revoke session (Protected)
   * DELETE /api/auth/sessions/:sessionId
   */
  async revokeSession(sessionId: string): Promise<ApiResponse<void>> {
    return apiService.delete(`${API_ENDPOINTS.AUTH.SESSIONS}/${sessionId}`);
  }
}

export const authService = new AuthService();

