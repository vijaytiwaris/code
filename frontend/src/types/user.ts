// User related types

import { BaseEntity, UserRole } from './common';

export interface User extends BaseEntity {
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  avatar?: string;
  isEmailVerified: boolean;
  isActive: boolean;
  lastLoginAt?: string;
  preferences: UserPreferences;
}

export interface UserPreferences {
  theme: 'light' | 'dark';
  language: string;
  timezone: string;
  notifications: NotificationSettings;
}

export interface NotificationSettings {
  email: boolean;
  push: boolean;
  sms: boolean;
  marketing: boolean;
}

// Backend response structure can vary, so we make it flexible
export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  displayName?: string;
  phone?: string;
  avatar?: string;
  bio?: string;
  location?: string;
  website?: string;
  dateOfBirth?: string;
  gender?: string;
  country?: string;
  city?: string;
  address?: string;
  socialLinks?: SocialLinks;
  preferences?: UserPreferences;
  // Backend may return nested structure
  accountInfo?: {
    firstName?: string;
    lastName?: string;
    displayName?: string;
    phone?: string;
    dateOfBirth?: string;
    gender?: string;
    country?: string;
    city?: string;
    address?: string;
    profileImageUrl?: string;
    websiteUrl?: string;
    bio?: string;
  };
  credentials?: {
    email?: string;
  };
}

export interface SocialLinks {
  twitter?: string;
  linkedin?: string;
  github?: string;
  instagram?: string;
}

export interface UpdateProfileData {
  firstName?: string;
  lastName?: string;
  displayName?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  country?: string;
  city?: string;
  address?: string;
  bio?: string;
  location?: string;
  website?: string;
  socialLinks?: Partial<SocialLinks>;
}

export interface UpdatePreferencesData {
  theme?: 'light' | 'dark';
  language?: string;
  timezone?: string;
  notifications?: Partial<NotificationSettings>;
}

