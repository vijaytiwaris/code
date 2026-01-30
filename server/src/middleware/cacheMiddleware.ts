/**
 * Cache Middleware
 * 
 * Provides API response caching with Redis
 */

import { Request, Response, NextFunction } from 'express';
import { cacheService } from '@/services/cacheService';
import crypto from 'crypto';

interface CacheOptions {
  ttl?: number; // Time to live in seconds
  keyPrefix?: string; // Cache key prefix
  includeQuery?: boolean; // Include query params in cache key
  includeUser?: boolean; // Include user ID in cache key (for user-specific data)
}

/**
 * Generate cache key from request
 */
const generateCacheKey = (req: Request, options?: CacheOptions): string => {
  const parts: string[] = [];
  
  if (options?.keyPrefix) {
    parts.push(options.keyPrefix);
  }
  
  // Add path
  parts.push(req.path);
  
  // Add query params if needed
  if (options?.includeQuery && Object.keys(req.query).length > 0) {
    const queryString = JSON.stringify(req.query);
    const queryHash = crypto.createHash('md5').update(queryString).digest('hex');
    parts.push(`q:${queryHash}`);
  }
  
  // Add user ID if needed
  if (options?.includeUser && (req as any).user?.id) {
    parts.push(`u:${(req as any).user.id}`);
  }
  
  return parts.join(':');
};

/**
 * Cache middleware factory
 */
export const cacheMiddleware = (options?: CacheOptions) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    // Skip caching for non-GET requests
    if (req.method !== 'GET') {
      return next();
    }

    // Skip caching if disabled
    if (process.env.ENABLE_CACHING === 'false') {
      return next();
    }

    try {
      const cacheKey = generateCacheKey(req, options);
      const cached = await cacheService.get(cacheKey, {
        prefix: options?.keyPrefix || 'api',
      });

      if (cached !== null) {
        // Set cache hit header
        res.setHeader('X-Cache', 'HIT');
        res.json(cached);
        return;
      }

      // Set cache miss header
      res.setHeader('X-Cache', 'MISS');

      // Override res.json to cache the response
      const originalJson = res.json.bind(res);
      res.json = function (body: any) {
        // Cache successful responses only
        if (res.statusCode >= 200 && res.statusCode < 300) {
          cacheService.set(cacheKey, body, {
            ttl: options?.ttl || 300, // Default 5 minutes
            prefix: options?.keyPrefix || 'api',
          }).catch((err) => {
            console.error('Cache set error:', err);
          });
        }
        return originalJson(body);
      };

      next();
    } catch (error) {
      // If caching fails, continue without caching
      console.error('Cache middleware error:', error);
      next();
    }
  };
};

/**
 * Pre-configured cache middlewares for common use cases
 */
export const cacheProblems = cacheMiddleware({
  ttl: 3600, // 1 hour
  keyPrefix: 'problems',
  includeQuery: true,
});

export const cacheLeaderboards = cacheMiddleware({
  ttl: 300, // 5 minutes
  keyPrefix: 'leaderboards',
  includeQuery: true,
});

export const cacheUserStats = cacheMiddleware({
  ttl: 900, // 15 minutes
  keyPrefix: 'user-stats',
  includeUser: true,
});

export const cacheContests = cacheMiddleware({
  ttl: 60, // 1 minute
  keyPrefix: 'contests',
  includeQuery: true,
});

