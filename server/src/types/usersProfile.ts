// User Profile related types

import { BaseEntity } from './common';

/**
 * User Profile - Extended profile for users
 */
export interface UserProfile extends BaseEntity {
  userId: string;
  resumeUrl?: string;
  resumeText?: string;
  expectedSalaryMin?: number;
  expectedSalaryMax?: number;
  currency: string;
  currentLocation?: string;
  preferredLocations: string[];
  willingToRelocate: boolean;
  remotePreference: 'no' | 'yes' | 'hybrid';
  noticePeriodDays: number;
  profileStrength: number; // 0-100
  linkedinUrl?: string;
  portfolioUrl?: string;
  githubUrl?: string;
  availabilityStatus: 'available' | 'not_available' | 'actively_looking' | 'open_to_opportunities';
}

/**
 * Create User Profile Data
 */
export interface CreateUserProfileData {
  userId: string;
  resumeUrl?: string;
  resumeText?: string;
  expectedSalaryMin?: number;
  expectedSalaryMax?: number;
  currency?: string;
  currentLocation?: string;
  preferredLocations?: string[];
  willingToRelocate?: boolean;
  remotePreference?: 'no' | 'yes' | 'hybrid';
  noticePeriodDays?: number;
  linkedinUrl?: string;
  portfolioUrl?: string;
  githubUrl?: string;
  availabilityStatus?: 'available' | 'not_available' | 'actively_looking' | 'open_to_opportunities';
}

/**
 * Update User Profile Data
 */
export interface UpdateUserProfileData {
  resumeUrl?: string;
  resumeText?: string;
  expectedSalaryMin?: number;
  expectedSalaryMax?: number;
  currency?: string;
  currentLocation?: string;
  preferredLocations?: string[];
  willingToRelocate?: boolean;
  remotePreference?: 'no' | 'yes' | 'hybrid';
  noticePeriodDays?: number;
  profileStrength?: number;
  linkedinUrl?: string;
  portfolioUrl?: string;
  githubUrl?: string;
  availabilityStatus?: 'available' | 'not_available' | 'actively_looking' | 'open_to_opportunities';
}




