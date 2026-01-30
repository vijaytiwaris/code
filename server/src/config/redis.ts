// Redis configuration

import { RedisConfig } from '@/types/database';

export const redisConfig: RedisConfig = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379', 10),
  password: process.env.REDIS_PASSWORD,
  db: 0,
  retryDelayOnFailover: 100,
  maxRetriesPerRequest: 3,
};

// Check if Redis is enabled via environment variable
const isRedisEnabled = process.env.ENABLE_REDIS !== 'false';

export const connectRedis = async (): Promise<any> => {
  // Skip Redis if disabled
  if (!isRedisEnabled) {
    console.log('Redis is disabled (ENABLE_REDIS=false). Skipping connection.');
    return null;
  }

  try {
    const Redis = await import('ioredis');
    
    // Create Redis client with lazyConnect to prevent immediate connection
    const redis = new Redis.default({
      ...redisConfig,
      lazyConnect: true, // Don't connect immediately
      enableOfflineQueue: false, // Don't queue commands if offline
      maxRetriesPerRequest: null, // Retry indefinitely or set to 3
      retryStrategy: (times: number) => {
        // Stop retrying after 5 attempts
        if (times > 5) {
          console.warn('Redis: Max retry attempts reached. Redis will be unavailable.');
          return null; // Stop retrying
        }
        // Exponential backoff
        return Math.min(times * 200, 2000);
      },
      connectTimeout: 5000, // 5 seconds timeout
      enableReadyCheck: false, // Don't check ready state
    });
    
    // Suppress unhandled error events
    redis.on('error', () => {
      // Silently handle errors - we'll catch connection errors below
    });
    
    // Try to connect
    try {
      await redis.connect();
      console.log('✅ Redis Connected');
    } catch (connectError: any) {
      console.warn('⚠️  Redis connection failed. Server will continue without Redis.');
      console.warn('   To enable Redis: Install Redis server and set ENABLE_REDIS=true');
      console.warn('   Or disable Redis: Set ENABLE_REDIS=false in .env');
      
      // Close the client to prevent further connection attempts
      redis.disconnect();
      return null;
    }
    
    redis.on('connect', () => {
      console.log('✅ Redis Connected');
    });
    
    redis.on('ready', () => {
      console.log('✅ Redis Ready');
    });
    
    // Remove the duplicate error handler - already handled above
    redis.removeAllListeners('error');
    redis.on('error', (err) => {
      // Silently handle errors after initial connection attempt
      // Only log if it was previously connected
      if (redis.status === 'ready') {
        console.warn('⚠️  Redis error:', err.message);
      }
    });
    
    redis.on('close', () => {
      console.warn('⚠️  Redis connection closed');
    });
    
    return redis;
  } catch (error: any) {
    console.warn('⚠️  Redis initialization failed:', error.message);
    console.warn('   Server will continue without Redis.');
    return null;
  }
};

