/**
 * Types for user profile system
 * Following code.sql schema exactly
 */

// ============================================================================
// Database Row Types (snake_case)
// ============================================================================

export interface UserAccountInfoRow {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  display_name: string | null;
  phone: string | null;
  date_of_birth: Date | null;
  gender: string | null;
  country: string | null;
  city: string | null;
  address: string | null;
  profile_image_url: string | null;
  bio: string | null;
  website_url: string | null;
  account_type: string;
  account_status: string;
  email_verified: boolean;
  phone_verified: boolean;
  account_created_at: Date;
  account_activated_at: Date | null;
  account_deactivated_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface UserCredentialsRow {
  id: string;
  email: string;
  username: string;
  password_hash: string;
  password_changed_at: Date | null;
  is_password_temporary: boolean;
  password_expires_at: Date | null;
  failed_login_attempts: number;
  account_locked_until: Date | null;
  last_password_reset_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface UserPreferencesRow {
  id: string;
  user_id: string;
  theme: string;
  language_preference: string;
  editor_font_size: number;
  editor_theme: string;
  editor_tab_size: number;
  editor_word_wrap: boolean;
  editor_line_numbers: boolean;
  editor_auto_complete: boolean;
  editor_auto_save: boolean;
  editor_auto_save_interval: number;
  timezone: string;
  date_format: string;
  time_format: string;
  created_at: Date;
  updated_at: Date;
}

export interface UserSubscriptionRow {
  id: string;
  user_id: string;
  subscription_type: string;
  subscription_status: string;
  start_date: Date;
  end_date: Date | null;
  expiry_date: Date | null;
  auto_renewal: boolean;
  payment_method: string | null;
  payment_gateway: string | null;
  transaction_id: string | null;
  amount_paid: number | null;
  currency: string;
  billing_cycle: string | null;
  next_billing_date: Date | null;
  cancelled_at: Date | null;
  cancellation_reason: string | null;
  created_at: Date;
  updated_at: Date;
}

// ============================================================================
// Application Types (camelCase)
// ============================================================================

export type Theme = 'light' | 'dark' | 'auto';
export type TimeFormat = '24h' | '12h';
export type SubscriptionType = 'free' | 'premium' | 'enterprise';
export type SubscriptionStatus = 'active' | 'expired' | 'cancelled' | 'suspended' | 'pending';
export type BillingCycle = 'monthly' | 'quarterly' | 'yearly' | 'lifetime';

export interface EditorSettings {
  fontSize: number;
  theme: string;
  tabSize: number;
  wordWrap: boolean;
  lineNumbers: boolean;
  autoComplete: boolean;
  autoSave: boolean;
  autoSaveInterval: number;
}

export interface NotificationPreferences {
  emailNotifications?: boolean;
  pushNotifications?: boolean;
  contestReminders?: boolean;
  problemRecommendations?: boolean;
  achievementAlerts?: boolean;
  [key: string]: any; // For flexible JSONB structure
}

export interface UserProfile {
  id: string;
  userId: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  displayName: string | null;
  phone: string | null;
  dateOfBirth: Date | null;
  gender: string | null;
  country: string | null;
  city: string | null;
  address: string | null;
  profileImageUrl: string | null;
  bio: string | null;
  websiteUrl: string | null;
  accountType: string;
  accountStatus: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  accountCreatedAt: Date;
  accountActivatedAt: Date | null;
  accountDeactivatedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserPreferences {
  id: string;
  userId: string;
  theme: Theme;
  languagePreference: string;
  editorSettings: EditorSettings;
  timezone: string;
  dateFormat: string;
  timeFormat: TimeFormat;
  notificationPreferences?: NotificationPreferences;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserSubscription {
  id: string;
  userId: string;
  subscriptionType: SubscriptionType;
  subscriptionStatus: SubscriptionStatus;
  startDate: Date;
  endDate: Date | null;
  expiryDate: Date | null;
  autoRenewal: boolean;
  paymentMethod: string | null;
  paymentGateway: string | null;
  transactionId: string | null;
  amountPaid: number | null;
  currency: string;
  billingCycle: BillingCycle | null;
  nextBillingDate: Date | null;
  cancelledAt: Date | null;
  cancellationReason: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================================
// DTOs (Data Transfer Objects)
// ============================================================================

export interface UpdateProfileData {
  firstName?: string;
  lastName?: string;
  displayName?: string | null;
  phone?: string | null;
  dateOfBirth?: Date | null;
  gender?: string | null;
  country?: string | null;
  city?: string | null;
  address?: string | null;
  bio?: string | null;
  websiteUrl?: string | null;
}

export interface UpdatePreferencesData {
  theme?: Theme;
  languagePreference?: string;
  editorSettings?: Partial<EditorSettings>;
  timezone?: string;
  dateFormat?: string;
  timeFormat?: TimeFormat;
  notificationPreferences?: NotificationPreferences;
}

export interface CreateSubscriptionData {
  subscriptionType: SubscriptionType;
  subscriptionStatus?: SubscriptionStatus;
  startDate?: Date;
  endDate?: Date | null;
  expiryDate?: Date | null;
  autoRenewal?: boolean;
  paymentMethod?: string | null;
  paymentGateway?: string | null;
  transactionId?: string | null;
  amountPaid?: number | null;
  currency?: string;
  billingCycle?: BillingCycle | null;
  nextBillingDate?: Date | null;
}

export interface UpdateSubscriptionData {
  subscriptionType?: SubscriptionType;
  subscriptionStatus?: SubscriptionStatus;
  endDate?: Date | null;
  expiryDate?: Date | null;
  autoRenewal?: boolean;
  cancelledAt?: Date | null;
  cancellationReason?: string | null;
}



