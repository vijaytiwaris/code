// Health service

import { connectRedis, pool } from '@/config';
import { HealthCheck } from '@/types/api';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class HealthService {
  /**
   * Get basic health status
   */
  async getHealth(): Promise<HealthCheck> {
    try {
      const services = await this.checkServices();
      
      return {
        status: services.database && services.redis ? 'healthy' : 'unhealthy',
        uptime: process.uptime(),
        timestamp: new Date(),
        services,
        version: process.env.npm_package_version || '1.0.0',
        environment: process.env.NODE_ENV || 'development',
      };
    } catch (error: any) {
      logger.error('Health check error:', error);
      throw {
        statusCode: HttpStatus.SERVICE_UNAVAILABLE,
        message: 'Service is unhealthy',
      };
    }
  }

  /**
   * Get readiness status
   */
  async getReadiness(): Promise<HealthCheck> {
    try {
      const services = await this.checkServices();
      
      if (!services.database || !services.redis) {
        throw {
          statusCode: HttpStatus.SERVICE_UNAVAILABLE,
          message: 'Service is not ready',
        };
      }

      return {
        status: 'healthy',
        uptime: process.uptime(),
        timestamp: new Date(),
        services,
        version: process.env.npm_package_version || '1.0.0',
        environment: process.env.NODE_ENV || 'development',
      };
    } catch (error: any) {
      logger.error('Readiness check error:', error);
      throw error;
    }
  }

  /**
   * Get liveness status
   */
  async getLiveness(): Promise<HealthCheck> {
    try {
      return {
        status: 'healthy',
        uptime: process.uptime(),
        timestamp: new Date(),
        services: {
          database: true,
          redis: true,
          external: true,
        },
        version: process.env.npm_package_version || '1.0.0',
        environment: process.env.NODE_ENV || 'development',
      };
    } catch (error: any) {
      logger.error('Liveness check error:', error);
      throw {
        statusCode: HttpStatus.SERVICE_UNAVAILABLE,
        message: 'Service is not alive',
      };
    }
  }

  /**
   * Check all services
   */
  private async checkServices(): Promise<{ database: boolean; redis: boolean; external: boolean }> {
    const services = {
      database: false,
      redis: false,
      external: true, // Assume external services are always available
    };

    try {
      // Check PostgreSQL connection
      const result = await pool.query('SELECT 1');
      services.database = result.rows.length > 0;
    } catch (error) {
      logger.error('Database health check failed:', error);
    }

    try {
      // Check Redis connection
      const redis = await connectRedis();
      services.redis = redis.status === 'ready';
    } catch (error) {
      logger.error('Redis health check failed:', error);
    }

    return services;
  }
}

export const healthService = new HealthService();

