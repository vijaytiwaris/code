/**
 * Profile Service
 * 
 * API calls for profile, preferences, and subscription operations
 */

import { apiService } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import { ApiResponse } from '@/types/api';
import axios from 'axios';
import { API_CONFIG } from '@/constants/api';

// Profile types (matching backend)
export interface UserProfile {
  id: string;
  userId: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  displayName: string | null;
  phone: string | null;
  dateOfBirth: string | null;
  gender: string | null;
  country: string | null;
  city: string | null;
  address: string | null;
  profileImageUrl: string | null;
  bio: string | null;
  websiteUrl: string | null;
  accountType: string;
  accountStatus: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  accountCreatedAt: string;
  accountActivatedAt: string | null;
  accountDeactivatedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserPreferences {
  id: string;
  userId: string;
  theme: 'light' | 'dark' | 'auto';
  languagePreference: string;
  editorSettings: {
    fontSize: number;
    theme: string;
    tabSize: number;
    wordWrap: boolean;
    lineNumbers: boolean;
    autoComplete: boolean;
    autoSave: boolean;
    autoSaveInterval: number;
  };
  timezone: string;
  dateFormat: string;
  timeFormat: '24h' | '12h';
  notificationPreferences?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface UserSubscription {
  id: string;
  userId: string;
  subscriptionType: 'free' | 'premium' | 'enterprise';
  subscriptionStatus: 'active' | 'expired' | 'cancelled' | 'suspended' | 'pending';
  startDate: string;
  endDate: string | null;
  expiryDate: string | null;
  autoRenewal: boolean;
  paymentMethod: string | null;
  paymentGateway: string | null;
  transactionId: string | null;
  amountPaid: number | null;
  currency: string;
  billingCycle: 'monthly' | 'quarterly' | 'yearly' | 'lifetime' | null;
  nextBillingDate: string | null;
  cancelledAt: string | null;
  cancellationReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateProfileData {
  firstName?: string;
  lastName?: string;
  displayName?: string | null;
  phone?: string | null;
  dateOfBirth?: string | null;
  gender?: string | null;
  country?: string | null;
  city?: string | null;
  address?: string | null;
  bio?: string | null;
  websiteUrl?: string | null;
}

export interface UpdatePreferencesData {
  theme?: 'light' | 'dark' | 'auto';
  languagePreference?: string;
  editorSettings?: Partial<{
    fontSize: number;
    theme: string;
    tabSize: number;
    wordWrap: boolean;
    lineNumbers: boolean;
    autoComplete: boolean;
    autoSave: boolean;
    autoSaveInterval: number;
  }>;
  timezone?: string;
  dateFormat?: string;
  timeFormat?: '24h' | '12h';
  notificationPreferences?: Record<string, any>;
}

class ProfileService {
  /**
   * Get user profile
   * GET /api/profile
   */
  async getProfile(): Promise<ApiResponse<UserProfile>> {
    return apiService.get<UserProfile>(API_ENDPOINTS.PROFILE.GET);
  }

  /**
   * Update profile
   * PUT /api/profile
   */
  async updateProfile(data: UpdateProfileData): Promise<ApiResponse<UserProfile>> {
    return apiService.put<UserProfile>(API_ENDPOINTS.PROFILE.UPDATE, data);
  }

  /**
   * Get preferences
   * GET /api/profile/preferences
   */
  async getPreferences(): Promise<ApiResponse<UserPreferences>> {
    return apiService.get<UserPreferences>(API_ENDPOINTS.PROFILE.PREFERENCES);
  }

  /**
   * Update preferences
   * PUT /api/profile/preferences
   */
  async updatePreferences(data: UpdatePreferencesData): Promise<ApiResponse<UserPreferences>> {
    return apiService.put<UserPreferences>(API_ENDPOINTS.PROFILE.PREFERENCES, data);
  }

  /**
   * Get subscription
   * GET /api/profile/subscription
   */
  async getSubscription(): Promise<ApiResponse<UserSubscription>> {
    return apiService.get<UserSubscription>(API_ENDPOINTS.PROFILE.SUBSCRIPTION);
  }

  /**
   * Upload profile image
   * POST /api/profile/avatar
   */
  async uploadAvatar(file: File): Promise<ApiResponse<{ imageUrl: string }>> {
    const formData = new FormData();
    formData.append('avatar', file);
    
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_CONFIG.BASE_URL}${API_ENDPOINTS.PROFILE.AVATAR}`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            ...(token && { Authorization: `Bearer ${token}` }),
          },
        }
      );
      
      return {
        success: true,
        data: response.data.data || response.data,
        message: response.data.message || 'Avatar uploaded successfully',
      };
    } catch (error: any) {
      return {
        success: false,
        data: null as any,
        message: error.response?.data?.message || 'Failed to upload avatar',
      };
    }
  }
}

export const profileService = new ProfileService();

