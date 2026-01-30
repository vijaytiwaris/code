// Logging middleware

import morgan from 'morgan';
import logger from '@/utils/logger';

// Custom morgan token for request ID
morgan.token('requestId', (req: any) => req.requestId);

// Custom morgan format
const morganFormat = ':requestId :method :url :status :response-time ms - :res[content-length]';

export const loggingMiddleware = morgan(morganFormat, {
  stream: {
    write: (message: string) => {
      logger.info(message.trim());
    },
  },
});

