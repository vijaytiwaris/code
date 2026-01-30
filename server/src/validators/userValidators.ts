// User validation schemas

import Joi from 'joi';
import { nameSchema, objectIdSchema } from '@/utils/validation';

// Re-export objectIdSchema for use in routes
export { objectIdSchema };

export const updateProfileSchema = Joi.object({
  firstName: nameSchema.optional(),
  lastName: nameSchema.optional(),
  bio: Joi.string().max(500).optional().messages({
    'string.max': 'Bio must not exceed 500 characters',
  }),
  location: Joi.string().max(100).optional().messages({
    'string.max': 'Location must not exceed 100 characters',
  }),
  website: Joi.string().uri().optional().messages({
    'string.uri': 'Please provide a valid website URL',
  }),
  socialLinks: Joi.object({
    twitter: Joi.string().uri().optional().messages({
      'string.uri': 'Please provide a valid Twitter URL',
    }),
    linkedin: Joi.string().uri().optional().messages({
      'string.uri': 'Please provide a valid LinkedIn URL',
    }),
    github: Joi.string().uri().optional().messages({
      'string.uri': 'Please provide a valid GitHub URL',
    }),
    instagram: Joi.string().uri().optional().messages({
      'string.uri': 'Please provide a valid Instagram URL',
    }),
  }).optional(),
});

// changePasswordSchema is now exported from @/validators/authValidators
// Use that one for consistency

export const updatePreferencesSchema = Joi.object({
  theme: Joi.string().valid('light', 'dark').optional(),
  language: Joi.string().min(2).max(5).optional().messages({
    'string.min': 'Language code must be at least 2 characters',
    'string.max': 'Language code must not exceed 5 characters',
  }),
  timezone: Joi.string().optional(),
  notifications: Joi.object({
    email: Joi.boolean().optional(),
    push: Joi.boolean().optional(),
    sms: Joi.boolean().optional(),
    marketing: Joi.boolean().optional(),
  }).optional(),
});

export const createUserSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Please provide a valid email address',
    'any.required': 'Email is required',
  }),
  firstName: nameSchema,
  lastName: nameSchema,
  password: Joi.string()
    .min(8)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .required()
    .messages({
      'string.min': 'Password must be at least 8 characters long',
      'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
      'any.required': 'Password is required',
    }),
  role: Joi.string().valid('admin', 'user', 'moderator').optional(),
});

export const updateUserSchema = Joi.object({
  firstName: nameSchema.optional(),
  lastName: nameSchema.optional(),
  email: Joi.string().email().optional().messages({
    'string.email': 'Please provide a valid email address',
  }),
  role: Joi.string().valid('admin', 'user', 'moderator').optional(),
  isActive: Joi.boolean().optional(),
});

