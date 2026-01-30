// API related types

// Re-export common types
export type { ApiResponse, PaginatedResponse, ApiError } from './common';

export interface ApiConfig {
  baseURL: string;
  timeout: number;
  headers: Record<string, string>;
}

export interface RequestConfig {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  url: string;
  data?: any;
  params?: Record<string, any>;
  headers?: Record<string, string>;
}

export interface ApiErrorResponse {
  message: string;
  code: string;
  statusCode: number;
  details?: Record<string, any>;
}

export interface RequestInterceptor {
  onRequest?: (config: RequestConfig) => RequestConfig;
  onRequestError?: (error: any) => Promise<any>;
}

export interface ResponseInterceptor {
  onResponse?: (response: any) => any;
  onResponseError?: (error: any) => Promise<any>;
}

export interface RetryConfig {
  retries: number;
  retryDelay: number;
  retryCondition?: (error: any) => boolean;
}

export interface CacheConfig {
  enabled: boolean;
  ttl: number; // Time to live in milliseconds
  keyGenerator?: (config: RequestConfig) => string;
}

