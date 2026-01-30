// Unit tests for AuthService

import { authService } from '@/services/authService';
import { userRepository } from '@/repositories/userRepository';
import { hashPassword, comparePassword, generateToken, verifyToken } from '@/utils/encryption';
import { HttpStatus } from '@/types/common';
import { UserRole } from '@/types/common';

// Mock dependencies
jest.mock('@/repositories/userRepository');
jest.mock('@/utils/encryption');
jest.mock('@/utils/logger');

const mockUserRepository = userRepository as jest.Mocked<typeof userRepository>;
const mockHashPassword = hashPassword as jest.MockedFunction<typeof hashPassword>;
const mockComparePassword = comparePassword as jest.MockedFunction<typeof comparePassword>;
const mockGenerateToken = generateToken as jest.MockedFunction<typeof generateToken>;
const mockVerifyToken = verifyToken as jest.MockedFunction<typeof verifyToken>;

describe('AuthService', () => {
  beforeEach(() => {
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

      const hashedPassword = 'hashed-password';
      const mockUser = {
        id: 'user-id',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        role: UserRole.USER,
        isEmailVerified: false,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockTokens = {
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      };

      mockHashPassword.mockResolvedValue(hashedPassword);
      mockUserRepository.emailExists.mockResolvedValue(false);
      mockUserRepository.create.mockResolvedValue(mockUser);
      mockGenerateToken
        .mockReturnValueOnce('access-token')
        .mockReturnValueOnce('refresh-token');

      // Act
      const result = await authService.register(userData);

      // Assert
      expect(mockUserRepository.emailExists).toHaveBeenCalledWith(userData.email);
      expect(mockHashPassword).toHaveBeenCalledWith(userData.password);
      expect(mockUserRepository.create).toHaveBeenCalledWith({
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        password: hashedPassword,
        role: UserRole.USER,
        isEmailVerified: false,
        isActive: true,
      });
      expect(mockGenerateToken).toHaveBeenCalledTimes(2);
      expect(result).toEqual({
        user: mockUser,
        tokens: mockTokens,
      });
    });

    it('should throw error if email already exists', async () => {
      // Arrange
      const userData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'Password123!',
        confirmPassword: 'Password123!',
      };

      mockUserRepository.emailExists.mockResolvedValue(true);

      // Act & Assert
      await expect(authService.register(userData)).rejects.toEqual({
        statusCode: HttpStatus.CONFLICT,
        message: 'Email already exists',
      });
    });

    it('should throw error if passwords do not match', async () => {
      // Arrange
      const userData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'Password123!',
        confirmPassword: 'DifferentPassword123!',
      };

      // Act & Assert
      await expect(authService.register(userData)).rejects.toEqual({
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'Passwords do not match',
      });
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
        password: 'hashed-password',
        role: UserRole.USER,
        isEmailVerified: true,
        isActive: true,
        lastLoginAt: new Date(),
      };

      const mockTokens = {
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      };

      mockUserRepository.findByEmailWithPassword.mockResolvedValue(mockUser);
      mockComparePassword.mockResolvedValue(true);
      mockUserRepository.updateLastLogin.mockResolvedValue(undefined);
      mockGenerateToken
        .mockReturnValueOnce('access-token')
        .mockReturnValueOnce('refresh-token');

      // Act
      const result = await authService.login(loginData);

      // Assert
      expect(mockUserRepository.findByEmailWithPassword).toHaveBeenCalledWith(loginData.email);
      expect(mockComparePassword).toHaveBeenCalledWith(loginData.password, mockUser.password);
      expect(mockUserRepository.updateLastLogin).toHaveBeenCalledWith(mockUser.id);
      expect(result).toEqual({
        user: {
          id: mockUser.id,
          firstName: mockUser.firstName,
          lastName: mockUser.lastName,
          email: mockUser.email,
          role: mockUser.role,
          isEmailVerified: mockUser.isEmailVerified,
          isActive: mockUser.isActive,
          lastLoginAt: mockUser.lastLoginAt,
        },
        tokens: mockTokens,
      });
    });

    it('should throw error if user not found', async () => {
      // Arrange
      const loginData = {
        email: 'john@example.com',
        password: 'Password123!',
      };

      mockUserRepository.findByEmailWithPassword.mockRejectedValue({
        statusCode: HttpStatus.NOT_FOUND,
        message: 'User not found',
      });

      // Act & Assert
      await expect(authService.login(loginData)).rejects.toEqual({
        statusCode: HttpStatus.NOT_FOUND,
        message: 'User not found',
      });
    });

    it('should throw error if password is incorrect', async () => {
      // Arrange
      const loginData = {
        email: 'john@example.com',
        password: 'WrongPassword123!',
      };

      const mockUser = {
        id: 'user-id',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'hashed-password',
        role: UserRole.USER,
        isEmailVerified: true,
        isActive: true,
      };

      mockUserRepository.findByEmailWithPassword.mockResolvedValue(mockUser);
      mockComparePassword.mockResolvedValue(false);

      // Act & Assert
      await expect(authService.login(loginData)).rejects.toEqual({
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Invalid credentials',
      });
    });

    it('should throw error if user is inactive', async () => {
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
        password: 'hashed-password',
        role: UserRole.USER,
        isEmailVerified: true,
        isActive: false,
      };

      mockUserRepository.findByEmailWithPassword.mockResolvedValue(mockUser);

      // Act & Assert
      await expect(authService.login(loginData)).rejects.toEqual({
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Account is inactive',
      });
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

      mockVerifyToken.mockReturnValue({ userId: 'user-id', type: 'refresh' });
      mockGenerateToken
        .mockReturnValueOnce('new-access-token')
        .mockReturnValueOnce('new-refresh-token');

      // Act
      const result = await authService.refreshToken(refreshData);

      // Assert
      expect(mockVerifyToken).toHaveBeenCalledWith(refreshData.refreshToken);
      expect(mockGenerateToken).toHaveBeenCalledTimes(2);
      expect(result).toEqual(mockTokens);
    });

    it('should throw error if refresh token is invalid', async () => {
      // Arrange
      const refreshData = {
        refreshToken: 'invalid-refresh-token',
      };

      mockVerifyToken.mockImplementation(() => {
        throw new Error('Invalid token');
      });

      // Act & Assert
      await expect(authService.refreshToken(refreshData)).rejects.toEqual({
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Invalid refresh token',
      });
    });
  });

  describe('logout', () => {
    it('should logout user successfully', async () => {
      // Arrange
      const userId = 'user-id';

      // Act
      const result = await authService.logout(userId);

      // Assert
      expect(result).toBeUndefined();
    });
  });
});

