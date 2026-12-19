// End-to-end style tests for the Express application (no external services required).

import request from 'supertest';
import app from '@/app';
import { healthService } from '@/services/healthService';
import { generateAccessToken } from '@/utils/encryption';

jest.mock('@/services/healthService');
jest.mock('@/repositories/usersSchemaRepository', () => ({
  usersSchemaRepository: {
    findCredentialsById: jest.fn().mockResolvedValue({ id: 'student-id', email: 'student@example.com' }),
    findAccountInfoByUserId: jest
      .fn()
      .mockResolvedValue({ account_status: 'active', account_type: 'student' }),
  },
}));
jest.mock('@/utils/logger');

const mockHealthService = healthService as jest.Mocked<typeof healthService>;

describe('Application E2E Tests', () => {
  describe('Health Check', () => {
    it('reports application health', async () => {
      mockHealthService.getHealth.mockResolvedValue({
        status: 'healthy',
        uptime: 1,
        timestamp: new Date(),
        services: { database: true, redis: true },
        version: '1.0.0',
        environment: 'test',
      } as any);

      const res = await request(app).get('/health');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('status', 'healthy');
      expect(res.body.data).toHaveProperty('timestamp');
      expect(res.body.data).toHaveProperty('uptime');
    });

    it('returns 503 when the health check fails', async () => {
      mockHealthService.getHealth.mockRejectedValue({ message: 'Service is unhealthy' });

      const res = await request(app).get('/health');

      expect(res.status).toBe(503);
      expect(res.body.success).toBe(false);
    });

    it('serves repeated health requests without throttling', async () => {
      mockHealthService.getHealth.mockResolvedValue({ status: 'healthy' } as any);

      const responses = await Promise.all(
        Array.from({ length: 10 }, () => request(app).get('/health'))
      );

      responses.forEach((r) => expect(r.status).toBe(200));
    });
  });

  describe('Error Handling', () => {
    it('returns 404 for an unknown route', async () => {
      const res = await request(app).get('/api/v1/does-not-exist');

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });

    it('rejects protected routes without a token', async () => {
      const res = await request(app).get('/api/v1/users/profile');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('rejects protected routes with an invalid token', async () => {
      const res = await request(app)
        .get('/api/v1/users/profile')
        .set('Authorization', 'Bearer invalid-token');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('rejects admin-only routes for a non-admin user', async () => {
      const token = generateAccessToken({
        userId: 'student-id',
        email: 'student@example.com',
        role: 'student',
      });

      const res = await request(app).get('/api/v1/users').set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Insufficient permissions');
    });
  });

  describe('CORS', () => {
    it('handles preflight requests', async () => {
      const res = await request(app)
        .options('/health')
        .set('Origin', 'http://localhost:3000')
        .set('Access-Control-Request-Method', 'GET');

      expect(res.status).toBeLessThan(300);
      expect(res.headers['access-control-allow-origin']).toBeDefined();
    });
  });
});
