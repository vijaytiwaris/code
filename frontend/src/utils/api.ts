// API utility functions

import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { API_CONFIG, HTTP_STATUS } from '@/constants/api';
import { ApiError, ApiResponse } from '@/types';

/**
 * Create axios instance with default configuration
 * Following Phase 1 React Integration Guide
 */
export const createApiClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: API_CONFIG.BASE_URL,
    timeout: API_CONFIG.TIMEOUT,
    // Don't set default Content-Type - set it per request based on data type
  });

  // Request interceptor - Add token and set Content-Type appropriately
  client.interceptors.request.use(
    (config) => {
      // Add auth token if available (using accessToken as per guide)
      const token = localStorage.getItem('accessToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      
      // Set Content-Type based on data type
      if (config.data instanceof FormData) {
        // For FormData, DO NOT set Content-Type - browser will set it with boundary
        // This is CRITICAL for multipart/form-data file uploads
        delete config.headers['Content-Type'];
      } else if (config.data && typeof config.data === 'object' && !config.headers['Content-Type']) {
        // For JSON data, set Content-Type if not already set
        config.headers['Content-Type'] = 'application/json';
      }
      
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  // Response interceptor - Handle token refresh
  client.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config;

      // If 401 and not already retried, try to refresh token
      if (error.response?.status === HTTP_STATUS.UNAUTHORIZED && !originalRequest._retry) {
        originalRequest._retry = true;

        try {
          const refreshToken = localStorage.getItem('refreshToken');
          if (!refreshToken) {
            throw new Error('No refresh token');
          }

          // Call refresh token API
          const response = await axios.post(`${API_CONFIG.BASE_URL}/api/auth/refresh-token`, {
            refreshToken,
          });

          const { accessToken, refreshToken: newRefreshToken } = response.data.data;

          // Update tokens in localStorage
          localStorage.setItem('accessToken', accessToken);
          localStorage.setItem('refreshToken', newRefreshToken);

          // Update authorization header
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;

          // Retry original request
          return client(originalRequest);
        } catch (refreshError) {
          // Refresh failed - logout user
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          window.location.href = '/';
          return Promise.reject(refreshError);
        }
      }

      return Promise.reject(error);
    }
  );

  return client;
};

/**
 * Handle API errors
 */
export const handleApiError = (error: any): ApiError => {
  if (error.response) {
    // Server responded with error status
    return {
      message: error.response.data?.message || 'An error occurred',
      code: error.response.data?.code || 'SERVER_ERROR',
      statusCode: error.response.status,
      details: error.response.data?.details,
    };
  } else if (error.request) {
    // Request was made but no response received
    return {
      message: 'Network error. Please check your connection.',
      code: 'NETWORK_ERROR',
      statusCode: 0,
    };
  } else {
    // Something else happened
    return {
      message: error.message || 'An unexpected error occurred',
      code: 'UNKNOWN_ERROR',
      statusCode: 0,
    };
  }
};

/**
 * Make API request with error handling
 * Backend returns responses in format: { success: boolean, data: T, message: string }
 */
export const apiRequest = async <T>(
  config: AxiosRequestConfig
): Promise<ApiResponse<T>> => {
  try {
    const client = createApiClient();
    const response: AxiosResponse<ApiResponse<T>> = await client.request(config);
    
    // Backend already returns { success, data, message } format
    // So we can return response.data directly
    if (response.data && typeof response.data === 'object' && 'success' in response.data) {
      return response.data as ApiResponse<T>;
    }
    
    // Fallback: if backend doesn't follow the format, wrap it
    return {
      success: true,
      data: response.data as any,
      message: 'Request successful',
    };
  } catch (error: any) {
    // If error response has the standard format, return it
    if (error.response?.data && typeof error.response.data === 'object' && 'success' in error.response.data) {
      return error.response.data as ApiResponse<T>;
    }
    
    // Otherwise, create error response
    const apiError = handleApiError(error);
    return {
      success: false,
      data: null as any,
      message: apiError.message,
      errors: [apiError.message],
    };
  }
};

/**
 * Retry failed requests
 */
export const retryRequest = async <T>(
  config: AxiosRequestConfig,
  maxRetries: number = 3
): Promise<ApiResponse<T>> => {
  let lastError: any;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const result = await apiRequest<T>(config);
      if (result.success) {
        return result;
      }
      lastError = result;
    } catch (error) {
      lastError = error;
    }
    
    if (attempt < maxRetries) {
      // Wait before retrying (exponential backoff)
      await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
    }
  }
  
  return lastError;
};

/**
 * Upload file with progress tracking
 */
export const uploadFile = async (
  file: File,
  endpoint: string,
  onProgress?: (progress: number) => void
): Promise<ApiResponse<any>> => {
  const formData = new FormData();
  formData.append('file', file);
  
  const config: AxiosRequestConfig = {
    method: 'POST',
    url: endpoint,
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(progress);
      }
    },
  };
  
  return apiRequest(config);
};

/**
 * Download file
 */
export const downloadFile = async (
  endpoint: string,
  filename?: string
): Promise<void> => {
  try {
    const client = createApiClient();
    const response = await client.get(endpoint, {
      responseType: 'blob',
    });
    
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename || 'download');
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Download failed:', error);
    throw error;
  }
};

