// Unit tests for AuthService

import { authService } from '@/services/authService';
import { userRepository } from '@/repositories';
import {
  hashPassword,
  comparePassword,
  generateAccessToken,
  generateRefreshToken,
  verifyToken,
  calculateExpiresIn,
} from '@/utils/encryption';
import { HttpStatus } from '@/types/common';

// Mock dependencies
jest.mock('@/repositories', () => ({
  userRepository: {
    emailExists: jest.fn(),
    create: jest.fn(),
    findById: jest.fn(),
    findByEmailWithPassword: jest.fn(),
    updateLastLogin: jest.fn(),
  },
}));
jest.mock('@/utils/encryption');
jest.mock('@/utils/logger');
jest.mock('@/config/jwt', () => ({ jwtConfig: { expiresIn: '15m' } }));

const mockUserRepository = userRepository as jest.Mocked<typeof userRepository>;
const mockHashPassword = hashPassword as jest.MockedFunction<typeof hashPassword>;
const mockComparePassword = comparePassword as jest.MockedFunction<typeof comparePassword>;
const mockGenerateAccessToken = generateAccessToken as jest.MockedFunction<typeof generateAccessToken>;
const mockGenerateRefreshToken = generateRefreshToken as jest.MockedFunction<typeof generateRefreshToken>;
const mockVerifyToken = verifyToken as jest.MockedFunction<typeof verifyToken>;
const mockCalculateExpiresIn = calculateExpiresIn as jest.MockedFunction<typeof calculateExpiresIn>;

const registerData = {
  username: 'johndoe',
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com',
  password: 'Password123!',
};

const mockUser = {
  id: 'user-id',
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com',
  role: 'student',
  isActive: true,
};

describe('AuthService', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockGenerateAccessToken.mockReturnValue('access-token');
    mockGenerateRefreshToken.mockReturnValue('refresh-token');
    mockCalculateExpiresIn.mockReturnValue(900);
  });

  describe('register', () => {
    it('registers a new user and returns tokens', async () => {
      mockUserRepository.emailExists.mockResolvedValue(false);
      mockHashPassword.mockResolvedValue('hashed-password');
      mockUserRepository.create.mockResolvedValue(mockUser as any);

      const result = await authService.register(registerData);

      expect(mockUserRepository.emailExists).toHaveBeenCalledWith(registerData.email);
      expect(mockHashPassword).toHaveBeenCalledWith(registerData.password);
      expect(mockUserRepository.create).toHaveBeenCalledWith({
        firstName: registerData.firstName,
        lastName: registerData.lastName,
        email: registerData.email,
        password: 'hashed-password',
      });
      expect(mockGenerateAccessToken).toHaveBeenCalledWith({
        userId: mockUser.id,
        email: mockUser.email,
        role: mockUser.role,
      });
      expect(result).toEqual({
        user: mockUser,
        tokens: { accessToken: 'access-token', refreshToken: 'refresh-token', expiresIn: 900 },
      });
    });

    it('throws CONFLICT if email already exists', async () => {
      mockUserRepository.emailExists.mockResolvedValue(true);

      await expect(authService.register(registerData)).rejects.toEqual({
        statusCode: HttpStatus.CONFLICT,
        message: 'Email already exists',
      });
      expect(mockUserRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    const userRow = { id: 'user-id', password: 'hashed-password', is_active: true };

    it('logs in successfully with email', async () => {
      mockUserRepository.findByEmailWithPassword.mockResolvedValue(userRow);
      mockComparePassword.mockResolvedValue(true);
      mockUserRepository.findById.mockResolvedValue(mockUser as any);

      const result = await authService.login({ email: 'john@example.com', password: 'Password123!' });

      expect(mockUserRepository.findByEmailWithPassword).toHaveBeenCalledWith('john@example.com');
      expect(mockComparePassword).toHaveBeenCalledWith('Password123!', 'hashed-password');
      expect(mockUserRepository.updateLastLogin).toHaveBeenCalledWith('user-id');
      expect(result.user).toEqual(mockUser);
      expect(result.tokens).toEqual({
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        expiresIn: 900,
      });
    });

    it('falls back to username as identifier', async () => {
      mockUserRepository.findByEmailWithPassword.mockResolvedValue(userRow);
      mockComparePassword.mockResolvedValue(true);
      mockUserRepository.findById.mockResolvedValue(mockUser as any);

      await authService.login({ username: 'johndoe', password: 'Password123!' });

      expect(mockUserRepository.findByEmailWithPassword).toHaveBeenCalledWith('johndoe');
    });

    it('throws UNAUTHORIZED if user not found', async () => {
      mockUserRepository.findByEmailWithPassword.mockResolvedValue(null);

      await expect(
        authService.login({ email: 'nobody@example.com', password: 'Password123!' })
      ).rejects.toEqual({ statusCode: HttpStatus.UNAUTHORIZED, message: 'Invalid credentials' });
    });

    it('throws UNAUTHORIZED if password is incorrect', async () => {
      mockUserRepository.findByEmailWithPassword.mockResolvedValue(userRow);
      mockComparePassword.mockResolvedValue(false);

      await expect(
        authService.login({ email: 'john@example.com', password: 'Wrong123!' })
      ).rejects.toEqual({ statusCode: HttpStatus.UNAUTHORIZED, message: 'Invalid credentials' });
      expect(mockUserRepository.updateLastLogin).not.toHaveBeenCalled();
    });

    it('throws FORBIDDEN if account is deactivated', async () => {
      mockUserRepository.findByEmailWithPassword.mockResolvedValue({ ...userRow, is_active: false });
      mockComparePassword.mockResolvedValue(true);

      await expect(
        authService.login({ email: 'john@example.com', password: 'Password123!' })
      ).rejects.toEqual({ statusCode: HttpStatus.FORBIDDEN, message: 'Account is deactivated' });
      expect(mockUserRepository.updateLastLogin).not.toHaveBeenCalled();
    });
  });

  describe('refreshToken', () => {
    it('issues a new access token', async () => {
      mockVerifyToken.mockReturnValue({ userId: 'user-id' } as any);
      mockUserRepository.findById.mockResolvedValue(mockUser as any);
      mockGenerateAccessToken.mockReturnValue('new-access-token');

      const result = await authService.refreshToken({ refreshToken: 'refresh-token' });

      expect(mockVerifyToken).toHaveBeenCalledWith('refresh-token');
      expect(mockUserRepository.findById).toHaveBeenCalledWith('user-id');
      expect(result).toEqual({ accessToken: 'new-access-token', expiresIn: 900 });
    });

    it('throws BAD_REQUEST if refresh token is missing', async () => {
      await expect(authService.refreshToken({ refreshToken: '' })).rejects.toEqual({
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'Refresh token is required',
      });
    });

    it('throws UNAUTHORIZED if token verification fails', async () => {
      mockVerifyToken.mockImplementation(() => {
        throw new Error('Invalid token');
      });

      await expect(authService.refreshToken({ refreshToken: 'bad' })).rejects.toEqual({
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Invalid or expired refresh token',
      });
    });

    it('throws UNAUTHORIZED if user is inactive', async () => {
      mockVerifyToken.mockReturnValue({ userId: 'user-id' } as any);
      mockUserRepository.findById.mockResolvedValue({ ...mockUser, isActive: false } as any);

      await expect(authService.refreshToken({ refreshToken: 'refresh-token' })).rejects.toEqual({
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Invalid or expired refresh token',
      });
    });
  });

  describe('logout', () => {
    it('resolves without a value', async () => {
      await expect(authService.logout({})).resolves.toBeUndefined();
    });
  });

  describe('forgotPassword', () => {
    it('resolves silently whether or not the email exists', async () => {
      mockUserRepository.emailExists.mockResolvedValue(false);
      await expect(authService.forgotPassword({ email: 'x@example.com' })).resolves.toBeUndefined();

      mockUserRepository.emailExists.mockResolvedValue(true);
      await expect(authService.forgotPassword({ email: 'john@example.com' })).resolves.toBeUndefined();
    });
  });
});
