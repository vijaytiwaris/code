/**
 * Performance Monitoring Middleware
 * 
 * Tracks response times, throughput, and resource usage
 */

import { Request, Response, NextFunction } from 'express';
import logger from '@/utils/logger';
import { cacheService } from '@/services/cacheService';

interface PerformanceMetrics {
  endpoint: string;
  method: string;
  responseTime: number;
  statusCode: number;
  timestamp: number;
  userId?: string;
}

class PerformanceMonitor {
  private metrics: PerformanceMetrics[] = [];
  private readonly maxMetrics = 1000; // Keep last 1000 metrics in memory
  private readonly slowQueryThreshold = 1000; // Log queries slower than 1 second

  /**
   * Record a request metric
   */
  record(metric: PerformanceMetrics): void {
    this.metrics.push(metric);
    
    // Keep only last N metrics
    if (this.metrics.length > this.maxMetrics) {
      this.metrics.shift();
    }

    // Log slow queries
    if (metric.responseTime > this.slowQueryThreshold) {
      logger.warn(`Slow query detected: ${metric.method} ${metric.endpoint} took ${metric.responseTime}ms`);
    }

    // Store in Redis for aggregation (async, don't block)
    this.storeMetric(metric).catch((err) => {
      // Silently fail - don't block request
      console.error('Failed to store metric:', err);
    });
  }

  /**
   * Store metric in Redis for aggregation
   */
  private async storeMetric(metric: PerformanceMetrics): Promise<void> {
    try {
      const key = `metrics:${metric.endpoint}:${metric.method}`;
      const timestamp = Math.floor(Date.now() / 60000); // Round to minute
      const minuteKey = `${key}:${timestamp}`;
      
      // Increment counter for this endpoint/minute
      await cacheService.set(minuteKey, {
        count: 1,
        totalTime: metric.responseTime,
        avgTime: metric.responseTime,
        statusCodes: { [metric.statusCode]: 1 },
      }, { ttl: 3600 }); // Keep for 1 hour
    } catch (error) {
      // Silently fail
    }
  }

  /**
   * Get performance statistics
   */
  getStats(): {
    totalRequests: number;
    avgResponseTime: number;
    slowQueries: number;
    endpoints: Record<string, { count: number; avgTime: number }>;
  } {
    const stats = {
      totalRequests: this.metrics.length,
      avgResponseTime: 0,
      slowQueries: 0,
      endpoints: {} as Record<string, { count: number; avgTime: number }>,
    };

    if (this.metrics.length === 0) {
      return stats;
    }

    let totalTime = 0;
    const endpointStats: Record<string, { count: number; totalTime: number }> = {};

    for (const metric of this.metrics) {
      totalTime += metric.responseTime;
      
      if (metric.responseTime > this.slowQueryThreshold) {
        stats.slowQueries++;
      }

      const endpointKey = `${metric.method} ${metric.endpoint}`;
      if (!endpointStats[endpointKey]) {
        endpointStats[endpointKey] = { count: 0, totalTime: 0 };
      }
      endpointStats[endpointKey].count++;
      endpointStats[endpointKey].totalTime += metric.responseTime;
    }

    stats.avgResponseTime = totalTime / this.metrics.length;

    // Calculate averages per endpoint
    for (const [endpoint, data] of Object.entries(endpointStats)) {
      stats.endpoints[endpoint] = {
        count: data.count,
        avgTime: data.totalTime / data.count,
      };
    }

    return stats;
  }

  /**
   * Clear metrics
   */
  clear(): void {
    this.metrics = [];
  }
}

export const performanceMonitor = new PerformanceMonitor();

/**
 * Performance monitoring middleware
 */
export const performanceMonitoringMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const startTime = Date.now();

  // Override res.end to measure response time
  const originalEnd = res.end.bind(res);
  res.end = function (chunk?: any, encoding?: any) {
    const responseTime = Date.now() - startTime;

    // Record metric
    performanceMonitor.record({
      endpoint: req.path,
      method: req.method,
      responseTime,
      statusCode: res.statusCode,
      timestamp: Date.now(),
      userId: (req as any).user?.id,
    });

    // Set performance headers
    res.setHeader('X-Response-Time', `${responseTime}ms`);
    res.setHeader('X-Request-ID', (req as any).requestId || 'unknown');

    return originalEnd(chunk, encoding);
  };

  next();
};

/**
 * Get performance stats endpoint handler
 */
export const getPerformanceStats = async (req: Request, res: Response): Promise<void> => {
  const stats = performanceMonitor.getStats();
  res.json({
    success: true,
    data: stats,
  });
};


