// CORS middleware

import cors from 'cors';
import { appConfig } from '@/config/app';

// Always allowed origins (local development ports + live production domains)
const DEFAULT_ALLOWED_ORIGINS = [
  'http://localhost:4015',
  'http://localhost:4016',
  'http://localhost:3000',
  'https://code.presentlytech.in',
  'http://code.presentlytech.in',
  'https://presentlytech.in',
  'http://presentlytech.in',
  'https://code.presently.in',
  'http://code.presently.in',
  'https://crm.presently.in',
  'http://crm.presently.in',
  'https://presently.in',
  'http://presently.in',
];

export const corsOptions = {
  origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
    // In development mode, allow ALL origins
    if (appConfig.nodeEnv === 'development') {
      return callback(null, true);
    }
    
    // Allow requests with no origin (mobile apps, Postman, curl, server-to-server, etc.)
    if (!origin || origin === 'null') {
      return callback(null, true);
    }
    
    const normalizedOrigin = origin.trim().replace(/\/$/, '');

    // Parse configured allowed origins from environment
    const envOrigins = (appConfig.cors.origin || '')
      .split(',')
      .map(o => o.trim().replace(/\/$/, ''))
      .filter(Boolean);

    const frontendUrl = process.env.FRONTEND_URL ? process.env.FRONTEND_URL.trim().replace(/\/$/, '') : null;

    const allowedOrigins = Array.from(new Set([
      ...DEFAULT_ALLOWED_ORIGINS,
      ...envOrigins,
      ...(frontendUrl ? [frontendUrl] : []),
    ]));

    // Check exact match OR any presentlytech.in or presently.in subdomain match (*.presentlytech.in / *.presently.in)
    const isAllowed =
      allowedOrigins.includes(normalizedOrigin) ||
      /^https?:\/\/([a-zA-Z0-9-]+\.)?presentlytech\.in$/.test(normalizedOrigin) ||
      /^https?:\/\/([a-zA-Z0-9-]+\.)?presently\.in$/.test(normalizedOrigin);

    if (isAllowed) {
      callback(null, true);
    } else {
      console.warn(`CORS blocked: ${origin} not in allowed origins:`, allowedOrigins);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
  exposedHeaders: ['Content-Range', 'X-Content-Range'],
};

export const corsMiddleware = cors(corsOptions);
