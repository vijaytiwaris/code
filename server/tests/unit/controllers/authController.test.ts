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
  let mockNext: jest.Mock;

  beforeEach(() => {
    mockRequest = {};
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    mockNext = jest.fn();
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      // Arrange
      const userData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'Password123!',
        confirmPassword: 'Password123!',
      };

      const mockUser = {
        id: 'user-id',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        role: 'user',
        isEmailVerified: false,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockTokens = {
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      };

      mockRequest.body = userData;
      mockAuthService.register.mockResolvedValue({
        user: mockUser,
        tokens: mockTokens,
      });

      // Act
      await authController.register(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockAuthService.register).toHaveBeenCalledWith(userData);
      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.CREATED);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        message: 'User registered successfully',
        data: {
          user: mockUser,
          tokens: mockTokens,
        },
      });
    });

    it('should handle registration error', async () => {
      // Arrange
      const userData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'Password123!',
        confirmPassword: 'Password123!',
      };

      const error = {
        statusCode: HttpStatus.CONFLICT,
        message: 'Email already exists',
      };

      mockRequest.body = userData;
      mockAuthService.register.mockRejectedValue(error);

      // Act
      await authController.register(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalledWith(error);
    });
  });

  describe('login', () => {
    it('should login user successfully', async () => {
      // Arrange
      const loginData = {
        email: 'john@example.com',
        password: 'Password123!',
      };

      const mockUser = {
        id: 'user-id',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        role: 'user',
        isEmailVerified: true,
        isActive: true,
        lastLoginAt: new Date(),
      };

      const mockTokens = {
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      };

      mockRequest.body = loginData;
      mockAuthService.login.mockResolvedValue({
        user: mockUser,
        tokens: mockTokens,
      });

      // Act
      await authController.login(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockAuthService.login).toHaveBeenCalledWith(loginData);
      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.OK);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        message: 'Login successful',
        data: {
          user: mockUser,
          tokens: mockTokens,
        },
      });
    });

    it('should handle login error', async () => {
      // Arrange
      const loginData = {
        email: 'john@example.com',
        password: 'Password123!',
      };

      const error = {
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Invalid credentials',
      };

      mockRequest.body = loginData;
      mockAuthService.login.mockRejectedValue(error);

      // Act
      await authController.login(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalledWith(error);
    });
  });

  describe('refreshToken', () => {
    it('should refresh token successfully', async () => {
      // Arrange
      const refreshData = {
        refreshToken: 'refresh-token',
      };

      const mockTokens = {
        accessToken: 'new-access-token',
        refreshToken: 'new-refresh-token',
      };

      mockRequest.body = refreshData;
      mockAuthService.refreshToken.mockResolvedValue(mockTokens);

      // Act
      await authController.refreshToken(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockAuthService.refreshToken).toHaveBeenCalledWith(refreshData);
      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.OK);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        message: 'Token refreshed successfully',
        data: mockTokens,
      });
    });

    it('should handle refresh token error', async () => {
      // Arrange
      const refreshData = {
        refreshToken: 'invalid-refresh-token',
      };

      const error = {
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Invalid refresh token',
      };

      mockRequest.body = refreshData;
      mockAuthService.refreshToken.mockRejectedValue(error);

      // Act
      await authController.refreshToken(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalledWith(error);
    });
  });

  describe('logout', () => {
    it('should logout user successfully', async () => {
      // Arrange
      const mockUser = {
        id: 'user-id',
        email: 'john@example.com',
      };

      mockRequest.user = mockUser;
      mockAuthService.logout.mockResolvedValue(undefined);

      // Act
      await authController.logout(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockAuthService.logout).toHaveBeenCalledWith(mockUser.id);
      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.OK);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        message: 'Logout successful',
      });
    });

    it('should handle logout error', async () => {
      // Arrange
      const mockUser = {
        id: 'user-id',
        email: 'john@example.com',
      };

      const error = {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Logout failed',
      };

      mockRequest.user = mockUser;
      mockAuthService.logout.mockRejectedValue(error);

      // Act
      await authController.logout(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalledWith(error);
    });
  });
});

