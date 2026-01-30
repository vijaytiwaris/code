// User service
// Following Phase 1 React Integration Guide

import { apiService } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import { UserProfile, UpdateProfileData } from '@/types/user';
import { ApiResponse } from '@/types/api';

class UserService {
  /**
   * Get user profile
   * GET /api/users/profile
   */
  async getProfile(): Promise<ApiResponse<UserProfile>> {
    return apiService.get(API_ENDPOINTS.USERS.PROFILE);
  }

  /**
   * Update user profile
   * PUT /api/users/profile
   */
  async updateProfile(data: UpdateProfileData): Promise<ApiResponse<UserProfile>> {
    return apiService.put(API_ENDPOINTS.USERS.UPDATE_PROFILE, data);
  }

  /**
   * Update profile image via URL
   * PUT /api/users/profile/image
   * Content-Type: application/json
   */
  async updateProfileImage(imageUrl: string): Promise<ApiResponse<UserProfile>> {
    return apiService.put(API_ENDPOINTS.USERS.PROFILE_IMAGE, { imageUrl });
  }

  /**
   * Update profile image via file upload
   * PUT /api/users/profile/image
   * Content-Type: multipart/form-data
   * Field name: profileImage (must be exact)
   */
  async uploadProfileImage(file: File): Promise<ApiResponse<UserProfile>> {
    // ✅ Checkpoint 1: Verify file is attached
    if (!file) {
      console.error('[Upload] No file provided');
      return {
        success: false,
        data: null as any,
        message: 'No file provided',
        errors: ['File is required'],
      };
    }

    console.log('[Upload] Starting upload:', {
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
    });

    // ✅ Checkpoint 3: FormData properly constructed
    const formData = new FormData();
    // ✅ Checkpoint 1: Field name must be exactly 'profileImage' (case-sensitive)
    formData.append('profileImage', file);

    // Verify FormData has the file
    console.log('[Upload] FormData created, field name: profileImage');
    console.log('[Upload] FormData has file:', formData.has('profileImage'));

    // ✅ Checkpoint 5: Authorization token present
    const token = localStorage.getItem('accessToken');
    if (!token) {
      console.error('[Upload] No token found');
      return {
        success: false,
        data: null as any,
        message: 'Authentication required',
        errors: ['Please login to upload image'],
      };
    }

    const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';
    const url = `${API_URL}${API_ENDPOINTS.USERS.PROFILE_IMAGE}`;
    
    console.log('[Upload] Sending request to:', url);
    console.log('[Upload] Method: PUT');
    console.log('[Upload] Headers: Authorization present');
    
    try {
      // ✅ Checkpoint 2: NOT setting Content-Type manually - browser sets it with boundary
      // ✅ Checkpoint 4: File attached to FormData (verified above)
      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          // DO NOT set Content-Type - browser automatically sets multipart/form-data with boundary
        },
        body: formData, // FormData with 'profileImage' field
      });

      console.log('[Upload] Response status:', response.status);
      console.log('[Upload] Response headers:', Object.fromEntries(response.headers.entries()));

      // Parse response
      let data;
      try {
        const text = await response.text();
        console.log('[Upload] Response text:', text);
        data = JSON.parse(text);
      } catch (error) {
        console.error('[Upload] Failed to parse response:', error);
        return {
          success: false,
          data: null as any,
          message: 'Invalid response from server',
          errors: ['Server response could not be parsed'],
        };
      }

      console.log('[Upload] Response data:', data);

      // Backend returns { success, data, message } format
      if (response.ok && data.success) {
        console.log('[Upload] Upload successful!');
        return data as ApiResponse<UserProfile>;
      }

      // Handle error response
      console.error('[Upload] Upload failed:', data.message);
      return {
        success: false,
        data: null as any,
        message: data.message || 'Failed to upload profile image',
        errors: data.errors || [],
      };
    } catch (error: any) {
      console.error('[Upload] Network error:', error);
      return {
        success: false,
        data: null as any,
        message: error?.message || 'Network error occurred',
        errors: [error?.message || 'Failed to connect to server'],
      };
    }
  }
}

export const userService = new UserService();

