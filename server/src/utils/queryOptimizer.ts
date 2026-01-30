/**
 * Query Optimizer Utilities
 * 
 * Provides utilities for database query optimization
 */

import { query } from '@/config/database';
import logger from '@/utils/logger';

/**
 * Execute query with EXPLAIN ANALYZE for optimization
 */
export const explainQuery = async (queryText: string, params?: any[]): Promise<any> => {
  try {
    const explainQuery = `EXPLAIN ANALYZE ${queryText}`;
    const result = await query(explainQuery, params);
    return result.rows;
  } catch (error: any) {
    logger.error('Explain query error:', error);
    throw error;
  }
};

/**
 * Log slow queries (queries taking longer than threshold)
 */
export const logSlowQuery = async (
  queryText: string,
  params: any[] | undefined,
  duration: number,
  threshold: number = 1000
): Promise<void> => {
  if (duration > threshold) {
    logger.warn('Slow query detected:', {
      query: queryText.substring(0, 200), // First 200 chars
      params: params?.slice(0, 5), // First 5 params
      duration: `${duration}ms`,
      threshold: `${threshold}ms`,
    });
  }
};

/**
 * Optimized query wrapper with performance tracking
 */
export const optimizedQuery = async (
  queryText: string,
  params?: any[]
): Promise<any> => {
  const startTime = Date.now();
  
  try {
    const result = await query(queryText, params);
    const duration = Date.now() - startTime;
    
    // Log slow queries
    await logSlowQuery(queryText, params, duration);
    
    return result;
  } catch (error: any) {
    const duration = Date.now() - startTime;
    logger.error('Query error:', {
      query: queryText.substring(0, 200),
      params: params?.slice(0, 5),
      duration: `${duration}ms`,
      error: error.message,
    });
    throw error;
  }
};

/**
 * Batch query executor for multiple queries
 */
export const batchQuery = async (
  queries: Array<{ text: string; params?: any[] }>
): Promise<any[]> => {
  const startTime = Date.now();
  const results: any[] = [];

  try {
    for (const { text, params } of queries) {
      const result = await query(text, params);
      results.push(result);
    }

    const duration = Date.now() - startTime;
    logger.info(`Batch query executed: ${queries.length} queries in ${duration}ms`);

    return results;
  } catch (error: any) {
    logger.error('Batch query error:', error);
    throw error;
  }
};

/**
 * Pagination helper with optimized LIMIT/OFFSET
 */
export const paginatedQuery = async (
  queryText: string,
  params: any[],
  page: number = 1,
  limit: number = 20
): Promise<{
  data: any[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}> => {
  const offset = (page - 1) * limit;

  // Get total count (optimized - use COUNT(*) with same WHERE clause)
  const countQuery = queryText.replace(
    /SELECT.*?FROM/i,
    'SELECT COUNT(*) as total FROM'
  ).replace(/ORDER BY.*$/i, '');

  const [dataResult, countResult] = await Promise.all([
    query(`${queryText} LIMIT $${params.length + 1} OFFSET $${params.length + 2}`, [
      ...params,
      limit,
      offset,
    ]),
    query(countQuery, params),
  ]);

  const total = parseInt(countResult.rows[0]?.total || '0', 10);
  const totalPages = Math.ceil(total / limit);

  return {
    data: dataResult.rows,
    total,
    page,
    limit,
    totalPages,
  };
};


