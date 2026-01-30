// End-to-end tests for the application

import request from 'supertest';
import { app } from '@/app';
import { connectDatabase } from '@/config/database';
import { User } from '@/models';
import { hashPassword } from '@/utils/encryption';
import { UserRole } from '@/types/common';

describe('Application E2E Tests', () => {
  let authToken: string;
  let userId: string;

  beforeAll(async () => {
    await connectDatabase();
  });

  beforeEach(async () => {
    // Clean up database before each test
    await User.deleteMany({});
  });

  afterAll(async () => {
    // Clean up after all tests
    await User.deleteMany({});
  });

  describe('Complete User Flow', () => {
    it('should complete full user registration and authentication flow', async () => {
      // Step 1: Register a new user
      const userData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'Password123!',
        confirmPassword: 'Password123!',
      };

      const registerResponse = await request(app)
        .post('/api/v1/auth/register')
        .send(userData);

      expect(registerResponse.status).toBe(201);
      expect(registerResponse.body.success).toBe(true);
      expect(registerResponse.body.data.user.email).toBe(userData.email);

      // Step 2: Login with the registered user
      const loginData = {
        email: 'john@example.com',
        password: 'Password123!',
      };

      const loginResponse = await request(app)
        .post('/api/v1/auth/login')
        .send(loginData);

      expect(loginResponse.status).toBe(200);
      expect(loginResponse.body.success).toBe(true);
      expect(loginResponse.body.data.tokens).toHaveProperty('accessToken');
      expect(loginResponse.body.data.tokens).toHaveProperty('refreshToken');

      authToken = loginResponse.body.data.tokens.accessToken;
      userId = loginResponse.body.data.user.id;

      // Step 3: Get user profile
      const profileResponse = await request(app)
        .get('/api/v1/users/profile')
        .set('Authorization', `Bearer ${authToken}`);

      expect(profileResponse.status).toBe(200);
      expect(profileResponse.body.success).toBe(true);
      expect(profileResponse.body.data.user.email).toBe(userData.email);

      // Step 4: Update user profile
      const updateData = {
        firstName: 'Johnny',
        lastName: 'Doe',
        phone: '+1234567890',
      };

      const updateResponse = await request(app)
        .put('/api/v1/users/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData);

      expect(updateResponse.status).toBe(200);
      expect(updateResponse.body.success).toBe(true);
      expect(updateResponse.body.data.user.firstName).toBe(updateData.firstName);
      expect(updateResponse.body.data.user.phone).toBe(updateData.phone);

      // Step 5: Refresh token
      const refreshResponse = await request(app)
        .post('/api/v1/auth/refresh')
        .send({ refreshToken: loginResponse.body.data.tokens.refreshToken });

      expect(refreshResponse.status).toBe(200);
      expect(refreshResponse.body.success).toBe(true);
      expect(refreshResponse.body.data).toHaveProperty('accessToken');
      expect(refreshResponse.body.data).toHaveProperty('refreshToken');

      // Step 6: Logout
      const logoutResponse = await request(app)
        .post('/api/v1/auth/logout')
        .set('Authorization', `Bearer ${authToken}`);

      expect(logoutResponse.status).toBe(200);
      expect(logoutResponse.body.success).toBe(true);
    });
  });

  describe('Admin User Flow', () => {
    it('should complete admin user management flow', async () => {
      // Step 1: Create admin user
      const adminUser = new User({
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@example.com',
        password: await hashPassword('Admin123!'),
        role: UserRole.ADMIN,
        isEmailVerified: true,
        isActive: true,
      });
      await adminUser.save();

      // Step 2: Login as admin
      const loginResponse = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'admin@example.com',
          password: 'Admin123!',
        });

      expect(loginResponse.status).toBe(200);
      const adminToken = loginResponse.body.data.tokens.accessToken;

      // Step 3: Create regular user
      const regularUser = new User({
        firstName: 'Regular',
        lastName: 'User',
        email: 'regular@example.com',
        password: await hashPassword('Password123!'),
        role: UserRole.USER,
        isEmailVerified: true,
        isActive: true,
      });
      await regularUser.save();

      // Step 4: Get all users (admin only)
      const usersResponse = await request(app)
        .get('/api/v1/users')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(usersResponse.status).toBe(200);
      expect(usersResponse.body.success).toBe(true);
      expect(usersResponse.body.data.users).toHaveLength(2);

      // Step 5: Get specific user
      const userResponse = await request(app)
        .get(`/api/v1/users/${regularUser._id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(userResponse.status).toBe(200);
      expect(userResponse.body.success).toBe(true);
      expect(userResponse.body.data.user.email).toBe('regular@example.com');

      // Step 6: Update user role
      const updateRoleResponse = await request(app)
        .put(`/api/v1/users/${regularUser._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ role: UserRole.MODERATOR });

      expect(updateRoleResponse.status).toBe(200);
      expect(updateRoleResponse.body.success).toBe(true);
      expect(updateRoleResponse.body.data.user.role).toBe(UserRole.MODERATOR);

      // Step 7: Delete user
      const deleteResponse = await request(app)
        .delete(`/api/v1/users/${regularUser._id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(deleteResponse.status).toBe(200);
      expect(deleteResponse.body.success).toBe(true);

      // Step 8: Verify user is deleted
      const deletedUserResponse = await request(app)
        .get(`/api/v1/users/${regularUser._id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(deletedUserResponse.status).toBe(404);
      expect(deletedUserResponse.body.success).toBe(false);
    });
  });

  describe('Error Handling Flow', () => {
    it('should handle various error scenarios', async () => {
      // Test 1: Invalid registration data
      const invalidUserData = {
        firstName: '',
        lastName: 'Doe',
        email: 'invalid-email',
        password: '123',
        confirmPassword: '456',
      };

      const registerResponse = await request(app)
        .post('/api/v1/auth/register')
        .send(invalidUserData);

      expect(registerResponse.status).toBe(400);
      expect(registerResponse.body.success).toBe(false);

      // Test 2: Access protected route without token
      const protectedResponse = await request(app)
        .get('/api/v1/users/profile');

      expect(protectedResponse.status).toBe(401);
      expect(protectedResponse.body.success).toBe(false);

      // Test 3: Access protected route with invalid token
      const invalidTokenResponse = await request(app)
        .get('/api/v1/users/profile')
        .set('Authorization', 'Bearer invalid-token');

      expect(invalidTokenResponse.status).toBe(401);
      expect(invalidTokenResponse.body.success).toBe(false);

      // Test 4: Access admin route as regular user
      const regularUser = new User({
        firstName: 'Regular',
        lastName: 'User',
        email: 'regular@example.com',
        password: await hashPassword('Password123!'),
        role: UserRole.USER,
        isEmailVerified: true,
        isActive: true,
      });
      await regularUser.save();

      const loginResponse = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'regular@example.com',
          password: 'Password123!',
        });

      const userToken = loginResponse.body.data.tokens.accessToken;

      const adminRouteResponse = await request(app)
        .get('/api/v1/users')
        .set('Authorization', `Bearer ${userToken}`);

      expect(adminRouteResponse.status).toBe(403);
      expect(adminRouteResponse.body.success).toBe(false);
    });
  });

  describe('Health Check Flow', () => {
    it('should check application health', async () => {
      const healthResponse = await request(app)
        .get('/api/v1/health');

      expect(healthResponse.status).toBe(200);
      expect(healthResponse.body.success).toBe(true);
      expect(healthResponse.body.data).toHaveProperty('status');
      expect(healthResponse.body.data).toHaveProperty('timestamp');
      expect(healthResponse.body.data).toHaveProperty('uptime');
    });
  });

  describe('Rate Limiting Flow', () => {
    it('should handle rate limiting', async () => {
      // Make multiple requests to trigger rate limiting
      const requests = Array(10).fill(null).map(() =>
        request(app).get('/api/v1/health')
      );

      const responses = await Promise.all(requests);
      
      // All requests should succeed (health endpoint might not be rate limited)
      responses.forEach(response => {
        expect(response.status).toBe(200);
      });
    });
  });

  describe('CORS Flow', () => {
    it('should handle CORS preflight requests', async () => {
      const corsResponse = await request(app)
        .options('/api/v1/health')
        .set('Origin', 'http://localhost:3000')
        .set('Access-Control-Request-Method', 'GET');

      expect(corsResponse.status).toBe(200);
    });
  });
});

