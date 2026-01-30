/**
 * Optimized Database Configuration
 * 
 * Enhanced connection pooling and query optimization
 */

import { Pool, PoolConfig } from 'pg';
import { databaseConfig } from './database';
import logger from '@/utils/logger';

// Enhanced pool configuration for better performance
export const optimizedPoolConfig: PoolConfig = {
  ...databaseConfig,
  max: parseInt(process.env.DB_MAX_CONNECTIONS || '20', 10), // Increased from 10
  min: parseInt(process.env.DB_MIN_CONNECTIONS || '5', 10), // Minimum connections
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
  // Statement timeout (prevent long-running queries)
  statement_timeout: parseInt(process.env.DB_STATEMENT_TIMEOUT || '30000', 10), // 30 seconds
  // Query timeout
  query_timeout: parseInt(process.env.DB_QUERY_TIMEOUT || '30000', 10), // 30 seconds
  // Keep connections alive
  keepAlive: true,
  keepAliveInitialDelayMillis: 10000,
};

// Create optimized pool
export const optimizedPool = new Pool(optimizedPoolConfig);

// Enhanced error handling
optimizedPool.on('error', (err, client) => {
  logger.error('Unexpected error on idle client', err);
  // Don't exit - let the pool handle reconnection
});

optimizedPool.on('connect', (client) => {
  logger.debug('New database client connected');
});

optimizedPool.on('remove', (client) => {
  logger.debug('Database client removed from pool');
});

/**
 * Get connection pool stats
 */
export const getPoolStats = () => {
  return {
    totalCount: optimizedPool.totalCount,
    idleCount: optimizedPool.idleCount,
    waitingCount: optimizedPool.waitingCount,
  };
};

/**
 * Health check for database pool
 */
export const checkPoolHealth = async (): Promise<{
  healthy: boolean;
  stats: ReturnType<typeof getPoolStats>;
  error?: string;
}> => {
  try {
    const client = await optimizedPool.connect();
    await client.query('SELECT 1');
    client.release();

    return {
      healthy: true,
      stats: getPoolStats(),
    };
  } catch (error: any) {
    return {
      healthy: false,
      stats: getPoolStats(),
      error: error.message,
    };
  }
};

/**
 * Graceful shutdown
 */
export const closePool = async (): Promise<void> => {
  try {
    await optimizedPool.end();
    logger.info('Database pool closed gracefully');
  } catch (error: any) {
    logger.error('Error closing database pool:', error);
  }
};


