// CORS middleware

import cors from 'cors';
import { appConfig } from '@/config/app';

export const corsOptions = {
  origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
    // In development mode, allow ALL origins (for easier local development)
    if (appConfig.nodeEnv === 'development') {
      return callback(null, true);
    }
    
    // Allow requests with no origin (mobile apps, Postman, curl, etc.)
    if (!origin || origin === 'null') {
      return callback(null, true);
    }
    
    // Check configured allowed origins (production mode)
    const allowedOrigins = appConfig.cors.origin.split(',').map(o => o.trim()).filter(o => o);
    if (allowedOrigins.length > 0 && allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.warn(`CORS blocked: ${origin} not in allowed origins:`, allowedOrigins);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: appConfig.cors.credentials,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
};

export const corsMiddleware = cors(corsOptions);

