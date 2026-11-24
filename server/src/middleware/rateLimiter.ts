// Rate limiting middleware

import rateLimit from 'express-rate-limit';
import { Request, Response, NextFunction } from 'express';
import { appConfig } from '@/config/app';

const isDevelopment = appConfig.nodeEnv === 'development' || appConfig.nodeEnv === 'test';

// No-op middleware for development (skip rate limiting)
const skipRateLimit = (req: Request, res: Response, next: NextFunction) => {
  next();
};

export const createRateLimiter = (options?: any) => {
  // In development, completely disable rate limiting
  if (isDevelopment) {
    return skipRateLimit as any;
  }
  
  return rateLimit({
    windowMs: options?.windowMs || appConfig.rateLimit.windowMs,
    max: options?.max || appConfig.rateLimit.max,
    message: {
      success: false,
      message: options?.message || 'Too many requests, please try again later',
    },
    standardHeaders: true,
    legacyHeaders: false,
    ...options,
  });
};

// General rate limiter
export const generalLimiter = createRateLimiter();

// Strict rate limiter for auth endpoints
// In development: DISABLED (no limits)
// In production: 5 requests per 15 minutes (strict security)
export const authLimiter = createRateLimiter({
  max: 5,
  windowMs: 15 * 60 * 1000, // 15 minutes
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again later',
  },
});

// API rate limiter
// In development: DISABLED (no limits)
// In production: 100 requests per 15 minutes
export const apiLimiter = createRateLimiter({
  max: 100,
  windowMs: 15 * 60 * 1000, // 15 minutes
});

// AI rate limiter (Section 5 of docs/ai-era-feature-spec.md)
// In development/test: DISABLED (no limits)
// In production: 20 AI requests per user per hour
export const aiLimiter = createRateLimiter({
  max: 20,
  windowMs: 60 * 60 * 1000, // 1 hour
  keyGenerator: (req: any) => req.user?.id || req.ip,
  message: {
    success: false,
    message: 'AI hourly quota exceeded (20 requests/hour). Please continue solving independently or try again later.',
  },
});

