// Encryption utilities

import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import crypto from 'crypto';
import { jwtConfig } from '@/config/jwt';
import { JWTPayload } from '@/types/common';

/**
 * Hash a password using bcrypt
 */
export const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = 12;
  return bcrypt.hash(password, saltRounds);
};

/**
 * Compare a password with its hash
 */
export const comparePassword = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};

/**
 * Generate JWT access token
 */
export const generateAccessToken = (payload: Omit<JWTPayload, 'iat' | 'exp'>): string => {
  const options: SignOptions = {
    expiresIn: jwtConfig.expiresIn as any,
    issuer: jwtConfig.issuer,
    audience: jwtConfig.audience,
  };
  return jwt.sign(payload, jwtConfig.secret, options);
};

/**
 * Generate JWT refresh token
 */
export const generateRefreshToken = (payload: Omit<JWTPayload, 'iat' | 'exp'>): string => {
  const options: SignOptions = {
    expiresIn: jwtConfig.refreshExpiresIn as any,
    issuer: jwtConfig.issuer,
    audience: jwtConfig.audience,
  };
  return jwt.sign(payload, jwtConfig.secret, options);
};

/**
 * Verify JWT token
 */
export const verifyToken = (token: string): JWTPayload => {
  return jwt.verify(token, jwtConfig.secret, {
    issuer: jwtConfig.issuer,
    audience: jwtConfig.audience,
  }) as JWTPayload;
};

/**
 * Generate random string
 */
export const generateRandomString = (length: number): string => {
  return crypto.randomBytes(length).toString('hex');
};

/**
 * Generate UUID v4
 */
export const generateUUID = (): string => {
  return crypto.randomUUID();
};

/**
 * Generate secure random token
 */
export const generateSecureToken = (length: number = 32): string => {
  return crypto.randomBytes(length).toString('base64url');
};

/**
 * Hash string with SHA-256
 */
export const hashString = (input: string): string => {
  return crypto.createHash('sha256').update(input).digest('hex');
};

/**
 * Calculate expiration time in seconds from JWT config string or number
 * Supports formats: 7d (days), 24h (hours), 60m (minutes), 3600s (seconds)
 * Or accepts number directly (in seconds)
 */
export const calculateExpiresIn = (expiresInConfig: string | number): number => {
  // If it's already a number, return as seconds
  if (typeof expiresInConfig === 'number') {
    return expiresInConfig;
  }

  const expiresInMatch = expiresInConfig.match(/(\d+)([dhms])/);
  
  if (!expiresInMatch) {
    // Default to 7 days if format is not recognized
    return 7 * 24 * 60 * 60;
  }

  const value = parseInt(expiresInMatch[1], 10);
  const unit = expiresInMatch[2];
  
  switch (unit) {
    case 'd':
      return value * 24 * 60 * 60; // days to seconds
    case 'h':
      return value * 60 * 60; // hours to seconds
    case 'm':
      return value * 60; // minutes to seconds
    case 's':
      return value; // seconds
    default:
      return 7 * 24 * 60 * 60; // Default: 7 days
  }
};

