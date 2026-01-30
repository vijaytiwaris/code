// Email background jobs

import { Queue, Worker } from 'bull';
import { emailService } from '@/services/emailService';
import logger from '@/utils/logger';

// Create email queue
const emailQueue = new Queue('email', {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
  },
});

// Email job types
export interface EmailJobData {
  type: 'welcome' | 'password-reset' | 'email-verification' | 'notification';
  to: string;
  subject: string;
  template: string;
  data?: any;
}

// Process email jobs
const emailWorker = new Worker('email', async (job) => {
  const { type, to, subject, template, data } = job.data as EmailJobData;

  try {
    switch (type) {
      case 'welcome':
        await emailService.sendWelcomeEmail(to, data);
        break;
      case 'password-reset':
        await emailService.sendPasswordResetEmail(to, data);
        break;
      case 'email-verification':
        await emailService.sendEmailVerificationEmail(to, data);
        break;
      case 'notification':
        await emailService.sendNotificationEmail(to, subject, template, data);
        break;
      default:
        throw new Error(`Unknown email type: ${type}`);
    }

    logger.info(`Email sent successfully to ${to}`);
  } catch (error) {
    logger.error('Email job failed:', error);
    throw error;
  }
});

// Add email job to queue
export const addEmailJob = async (data: EmailJobData, options?: any) => {
  return emailQueue.add('send-email', data, {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    ...options,
  });
};

// Get email queue stats
export const getEmailQueueStats = async () => {
  const [waiting, active, completed, failed] = await Promise.all([
    emailQueue.getWaiting(),
    emailQueue.getActive(),
    emailQueue.getCompleted(),
    emailQueue.getFailed(),
  ]);

  return {
    waiting: waiting.length,
    active: active.length,
    completed: completed.length,
    failed: failed.length,
  };
};

export { emailQueue };

