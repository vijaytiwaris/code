/**
 * Cache Service
 * 
 * Provides Redis-based caching with TTL support and cache invalidation
 */

import { connectRedis } from '@/config/redis';
import logger from '@/utils/logger';

interface CacheOptions {
  ttl?: number; // Time to live in seconds
  prefix?: string; // Key prefix
}

class CacheService {
  private redis: any = null;
  private isEnabled: boolean = false;

  async initialize(): Promise<void> {
    try {
      this.redis = await connectRedis();
      this.isEnabled = this.redis !== null;
      if (this.isEnabled) {
        logger.info('Cache service initialized');
      } else {
        logger.warn('Cache service disabled (Redis not available)');
      }
    } catch (error: any) {
      logger.error('Failed to initialize cache service:', error);
      this.isEnabled = false;
    }
  }

  /**
   * Get value from cache
   */
  async get<T>(key: string, options?: { prefix?: string }): Promise<T | null> {
    if (!this.isEnabled || !this.redis) {
      return null;
    }

    try {
      const fullKey = options?.prefix ? `${options.prefix}:${key}` : key;
      const value = await this.redis.get(fullKey);
      if (value) {
        return JSON.parse(value) as T;
      }
      return null;
    } catch (error: any) {
      logger.error(`Cache get error for key ${key}:`, error);
      return null;
    }
  }

  /**
   * Set value in cache
   */
  async set(key: string, value: any, options?: CacheOptions): Promise<boolean> {
    if (!this.isEnabled || !this.redis) {
      return false;
    }

    try {
      const fullKey = options?.prefix ? `${options.prefix}:${key}` : key;
      const serialized = JSON.stringify(value);
      
      if (options?.ttl) {
        await this.redis.setex(fullKey, options.ttl, serialized);
      } else {
        await this.redis.set(fullKey, serialized);
      }
      
      return true;
    } catch (error: any) {
      logger.error(`Cache set error for key ${key}:`, error);
      return false;
    }
  }

  /**
   * Delete value from cache
   */
  async del(key: string, prefix?: string): Promise<boolean> {
    if (!this.isEnabled || !this.redis) {
      return false;
    }

    try {
      const fullKey = prefix ? `${prefix}:${key}` : key;
      await this.redis.del(fullKey);
      return true;
    } catch (error: any) {
      logger.error(`Cache delete error for key ${key}:`, error);
      return false;
    }
  }

  /**
   * Delete multiple keys matching a pattern
   */
  async delPattern(pattern: string): Promise<number> {
    if (!this.isEnabled || !this.redis) {
      return 0;
    }

    try {
      const keys = await this.redis.keys(pattern);
      if (keys.length > 0) {
        await this.redis.del(...keys);
        return keys.length;
      }
      return 0;
    } catch (error: any) {
      logger.error(`Cache delete pattern error for ${pattern}:`, error);
      return 0;
    }
  }

  /**
   * Check if key exists
   */
  async exists(key: string): Promise<boolean> {
    if (!this.isEnabled || !this.redis) {
      return false;
    }

    try {
      const result = await this.redis.exists(key);
      return result === 1;
    } catch (error: any) {
      logger.error(`Cache exists error for key ${key}:`, error);
      return false;
    }
  }

  /**
   * Get or set value (cache-aside pattern)
   */
  async getOrSet<T>(
    key: string,
    fetchFn: () => Promise<T>,
    options?: CacheOptions
  ): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null) {
      return cached;
    }

    const value = await fetchFn();
    await this.set(key, value, options);
    return value;
  }

  /**
   * Invalidate cache by pattern
   */
  async invalidate(pattern: string): Promise<void> {
    await this.delPattern(pattern);
  }

  /**
   * Cache problem details (1 hour TTL)
   */
  async cacheProblem(problemId: string, problem: any): Promise<void> {
    await this.set(`problem:${problemId}`, problem, {
      prefix: 'problems',
      ttl: 3600, // 1 hour
    });
  }

  async getCachedProblem(problemId: string): Promise<any | null> {
    return this.get(`problem:${problemId}`, { prefix: 'problems' });
  }

  async getCachedLeaderboard(type: string): Promise<any | null> {
    return this.get(`leaderboard:${type}`, { prefix: 'leaderboards' });
  }

  /**
   * Cache leaderboard (5 minutes TTL)
   */
  async cacheLeaderboard(type: string, data: any): Promise<void> {
    await this.set(`leaderboard:${type}`, data, {
      prefix: 'leaderboards',
      ttl: 300, // 5 minutes
    });
  }

  /**
   * Cache user stats (15 minutes TTL)
   */
  async cacheUserStats(userId: string, stats: any): Promise<void> {
    await this.set(`stats:${userId}`, stats, {
      prefix: 'users',
      ttl: 900, // 15 minutes
    });
  }

  async getCachedUserStats(userId: string): Promise<any | null> {
    return this.get(`stats:${userId}`, { prefix: 'users' });
  }

  /**
   * Cache contest data (1 minute TTL during contest)
   */
  async cacheContest(contestId: string, data: any): Promise<void> {
    await this.set(`contest:${contestId}`, data, {
      prefix: 'contests',
      ttl: 60, // 1 minute
    });
  }

  async getCachedContest(contestId: string): Promise<any | null> {
    return this.get(`contest:${contestId}`, { prefix: 'contests' });
  }

  /**
   * Cache test cases (24 hours TTL)
   */
  async cacheTestCases(problemId: string, testCases: any[]): Promise<void> {
    await this.set(`testcases:${problemId}`, testCases, {
      prefix: 'problems',
      ttl: 86400, // 24 hours
    });
  }

  async getCachedTestCases(problemId: string): Promise<any[] | null> {
    return this.get(`testcases:${problemId}`, { prefix: 'problems' });
  }
}

// Export singleton instance
export const cacheService = new CacheService();

