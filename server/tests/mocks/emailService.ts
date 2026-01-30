// Mock for email service

export const mockEmailService = {
  sendWelcomeEmail: jest.fn().mockResolvedValue(undefined),
  sendPasswordResetEmail: jest.fn().mockResolvedValue(undefined),
  sendEmailVerificationEmail: jest.fn().mockResolvedValue(undefined),
  sendNotificationEmail: jest.fn().mockResolvedValue(undefined),
  sendCustomEmail: jest.fn().mockResolvedValue(undefined),
  sendBulkEmails: jest.fn().mockResolvedValue(undefined),
  testConnection: jest.fn().mockResolvedValue(true),
};

// Mock the email service module
jest.mock('@/services/emailService', () => ({
  emailService: mockEmailService,
}));

