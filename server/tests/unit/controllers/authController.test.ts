// Unit tests for AuthController

import { Request, Response } from 'express';
import { authController } from '@/controllers/authController';
import { authService } from '@/services/authService';
import { HttpStatus } from '@/types/common';

// Mock dependencies
jest.mock('@/services/authService');
jest.mock('@/utils/logger');

const mockAuthService = authService as jest.Mocked<typeof authService>;

describe('AuthController', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;

  const mockUser = {
    id: 'user-id',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    role: 'student',
  };
  const mockTokens = {
    accessToken: 'access-token',
    refreshToken: 'refresh-token',
    expiresIn: 900,
  };

  beforeEach(() => {
    jest.resetAllMocks();
    mockRequest = {};
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
  });

  describe('register', () => {
    const userData = {
      username: 'johndoe',
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
      password: 'Password123!',
    };

    it('responds 201 with user and tokens', async () => {
      mockRequest.body = userData;
      mockAuthService.register.mockResolvedValue({ user: mockUser, tokens: mockTokens });

      await authController.register(mockRequest as Request, mockResponse as Response);

      expect(mockAuthService.register).toHaveBeenCalledWith(userData);
      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.CREATED);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: { user: mockUser, tokens: mockTokens },
        message: 'Registration successful',
      });
    });

    it('responds with the service error status and message', async () => {
      mockRequest.body = userData;
      mockAuthService.register.mockRejectedValue({
        statusCode: HttpStatus.CONFLICT,
        message: 'Email already exists',
      });

      await authController.register(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.CONFLICT);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({ success: false, message: 'Email already exists' })
      );
    });

    it('falls back to 500 when the error has no status code', async () => {
      mockRequest.body = userData;
      mockAuthService.register.mockRejectedValue(new Error('boom'));

      await authController.register(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.INTERNAL_SERVER_ERROR);
    });
  });

  describe('login', () => {
    const loginData = { email: 'john@example.com', password: 'Password123!' };

    it('responds 200 with user and tokens', async () => {
      mockRequest.body = loginData;
      mockAuthService.login.mockResolvedValue({ user: mockUser, tokens: mockTokens });

      await authController.login(mockRequest as Request, mockResponse as Response);

      expect(mockAuthService.login).toHaveBeenCalledWith(loginData);
      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.OK);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: { user: mockUser, tokens: mockTokens },
        message: 'Login successful',
      });
    });

    it('responds with the service error status', async () => {
      mockRequest.body = loginData;
      mockAuthService.login.mockRejectedValue({
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Invalid credentials',
      });

      await authController.login(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.UNAUTHORIZED);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({ success: false, message: 'Invalid credentials' })
      );
    });

    it('defaults to 401 when the error has no status code', async () => {
      mockRequest.body = loginData;
      mockAuthService.login.mockRejectedValue(new Error('boom'));

      await authController.login(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.UNAUTHORIZED);
    });
  });

  describe('refreshToken', () => {
    it('responds 200 with the new access token', async () => {
      const refreshData = { refreshToken: 'refresh-token' };
      const result = { accessToken: 'new-access-token', expiresIn: 900 };
      mockRequest.body = refreshData;
      mockAuthService.refreshToken.mockResolvedValue(result);

      await authController.refreshToken(mockRequest as Request, mockResponse as Response);

      expect(mockAuthService.refreshToken).toHaveBeenCalledWith(refreshData);
      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.OK);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: result,
        message: 'Token refreshed successfully',
      });
    });

    it('responds with the service error status', async () => {
      mockRequest.body = { refreshToken: 'bad' };
      mockAuthService.refreshToken.mockRejectedValue({
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Invalid or expired refresh token',
      });

      await authController.refreshToken(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.UNAUTHORIZED);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({ success: false, message: 'Invalid or expired refresh token' })
      );
    });
  });

  describe('logout', () => {
    it('responds 200 on success', async () => {
      mockRequest.body = {};
      mockAuthService.logout.mockResolvedValue(undefined);

      await authController.logout(mockRequest as Request, mockResponse as Response);

      expect(mockAuthService.logout).toHaveBeenCalledWith(mockRequest.body);
      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.OK);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: null,
        message: 'Logout successful',
      });
    });

    it('responds 500 when logout fails', async () => {
      mockRequest.body = {};
      mockAuthService.logout.mockRejectedValue(new Error('Logout failed'));

      await authController.logout(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.INTERNAL_SERVER_ERROR);
    });
  });
});
