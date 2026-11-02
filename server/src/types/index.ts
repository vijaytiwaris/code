// Re-export all types
export * from './api';
export * from './user';
export * from './common';
export * from './database';
export * from './usersProfile';
export * from './problems';
export * from './submissions';
export * from './contests';
export * from './ratings';
export * from './community';
export * from './learning';
export * from './dashboard';
export * from './profile';
export * from './interviews';
export * from './gamification';
export * from './social';
export * from './notifications';
export * from './system';
export * from './admin';
export * from './topicPractice';
export * from './recommendations';
export * from './companies';
export * from './interviewResources';
export * from './aiCodeReview';
export * from './codeVisualization';
export * from './search';
// Auth types (excluding JWTPayload which is in common)
export {
  LoginCredentials,
  RegisterData,
  AuthTokens,
  RefreshTokenData,
  ForgotPasswordData,
  ResetPasswordData,
  ChangePasswordData,
  VerifyEmailData,
  ResendVerificationData,
  TokenInfo,
  RefreshTokenInfo,
} from './auth';

// Explicit re-exports to resolve ambiguous export * conflicts
export type { UserProfile, UpdatePreferencesData, UpdateProfileData, UserPreferences } from './user';
export type { TestCase } from './problems';
export type { SupportedLanguage } from './submissions';
export type { DifficultyLevel } from './learning';

