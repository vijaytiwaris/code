// Application configuration

import dotenv from 'dotenv';

dotenv.config();

export const appConfig = {
  // Server configuration
  port: parseInt(process.env.PORT || '3000', 10),
  host: process.env.HOST || 'localhost',
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // CORS configuration
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:4015,http://localhost:4016,http://localhost:3000,https://crm.presently.in,http://crm.presently.in',
    credentials: process.env.CORS_CREDENTIALS !== 'false',
  },
  
  // Rate limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 minutes
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
  },
  
  // File upload
  upload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760', 10), // 10MB
    uploadPath: process.env.UPLOAD_PATH || 'uploads/',
    allowedTypes: ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'],
  },
  
  // Logging
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    file: process.env.LOG_FILE || 'logs/app.log',
  },
  
  // Feature flags
  features: {
    swagger: process.env.ENABLE_SWAGGER === 'true',
    rateLimiting: process.env.ENABLE_RATE_LIMITING === 'true',
    cors: process.env.ENABLE_CORS === 'true',
    compression: process.env.ENABLE_COMPRESSION === 'true',
  },
  
  // Security
  security: {
    bcryptRounds: 12,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    refreshTokenExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  },
} as const;

