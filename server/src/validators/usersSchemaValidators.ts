/**
 * Validators for Users Schema APIs
 */

import Joi from 'joi';

// Create Account Validator
export const createAccountSchema = Joi.object({
  username: Joi.string()
    .min(3)
    .max(100)
    .alphanum()
    .required()
    .messages({
      'string.min': 'Username must be at least 3 characters',
      'string.max': 'Username must not exceed 100 characters',
      'string.alphanum': 'Username must contain only letters and numbers',
      'any.required': 'Username is required',
    }),
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required',
    }),
  password: Joi.string()
    .min(8)
    .max(100)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .required()
    .messages({
      'string.min': 'Password must be at least 8 characters',
      'string.max': 'Password must not exceed 100 characters',
      'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, and one number',
      'any.required': 'Password is required',
    }),
  firstName: Joi.string()
    .min(1)
    .max(100)
    .required()
    .messages({
      'string.min': 'First name is required',
      'string.max': 'First name must not exceed 100 characters',
      'any.required': 'First name is required',
    }),
  lastName: Joi.string()
    .min(1)
    .max(100)
    .required()
    .messages({
      'string.min': 'Last name is required',
      'string.max': 'Last name must not exceed 100 characters',
      'any.required': 'Last name is required',
    }),
  displayName: Joi.string()
    .max(150)
    .optional()
    .allow(null, ''),
  phone: Joi.string()
    .max(20)
    .pattern(/^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/)
    .optional()
    .allow(null, '')
    .messages({
      'string.pattern.base': 'Please provide a valid phone number',
    }),
  dateOfBirth: Joi.date()
    .max('now')
    .iso()
    .optional()
    .allow(null, '')
    .messages({
      'date.max': 'Date of birth cannot be in the future',
    }),
  gender: Joi.string()
    .max(20)
    .optional()
    .allow(null, ''),
  country: Joi.string()
    .max(100)
    .optional()
    .allow(null, ''),
  city: Joi.string()
    .max(100)
    .optional()
    .allow(null, ''),
  address: Joi.string()
    .max(500)
    .optional()
    .allow(null, ''),
  companyName: Joi.string()
    .min(2)
    .max(300)
    .optional()
    .allow(null, '')
    .messages({
      'string.min': 'Company name must be at least 2 characters',
      'string.max': 'Company name must not exceed 300 characters',
    }),
  accountType: Joi.string()
    // Public sign-up may only create students and companies. Privileged roles
    // (admin, ...) must never be self-assigned; admins are created by other admins.
    .valid('student', 'business', 'users')
    .optional()
    .default('student')
    .custom((value, helpers) => {
      // Convert 'users' to 'student' for backward compatibility
      if (value === 'users') {
        return 'student';
      }
      return value;
    }, 'accountType transformation'),
}).custom((value, helpers) => {
  // Companies must name themselves
  if (value.accountType === 'business' && !value.companyName) {
    return helpers.error('any.custom', {
      message: 'Company name is required for company accounts',
    });
  }
  // Ensure accountType is transformed from 'users' to 'student' if needed
  if (value.accountType === 'users') {
    value.accountType = 'student';
  }
  return value;
});

// Login Validator - Accepts username, email, or identifier
export const loginSchema = Joi.object({
  // Accept multiple field names for flexibility
  username: Joi.string().optional(),
  email: Joi.string().email().optional(),
  identifier: Joi.string().optional(), // For username OR email
  password: Joi.string()
    .required()
    .messages({
      'any.required': 'Password is required',
    }),
}).or('username', 'email', 'identifier').messages({
  'object.missing': 'Username, email, or identifier is required',
});

// Update Profile Validator
export const updateProfileSchema = Joi.object({
  firstName: Joi.string()
    .min(1)
    .max(100)
    .optional(),
  lastName: Joi.string()
    .min(1)
    .max(100)
    .optional(),
  displayName: Joi.string()
    .max(150)
    .optional()
    .allow(null, ''),
  phone: Joi.string()
    .max(20)
    .pattern(/^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/)
    .optional()
    .allow(null, '')
    .messages({
      'string.pattern.base': 'Please provide a valid phone number',
    }),
  dateOfBirth: Joi.date()
    .max('now')
    .iso()
    .optional()
    .allow(null, '')
    .messages({
      'date.max': 'Date of birth cannot be in the future',
    }),
  gender: Joi.string()
    .max(20)
    .optional()
    .allow(null, ''),
  country: Joi.string()
    .max(100)
    .optional()
    .allow(null, ''),
  city: Joi.string()
    .max(100)
    .optional()
    .allow(null, ''),
  address: Joi.string()
    .max(500)
    .optional()
    .allow(null, ''),
  bio: Joi.string()
    .max(1000)
    .optional()
    .allow(null, ''),
  websiteUrl: Joi.string()
    .uri()
    .max(500)
    .optional()
    .allow(null, '')
    .messages({
      'string.uri': 'Please provide a valid URL',
    }),
});

// Update Profile Image Validator
export const updateProfileImageSchema = Joi.object({
  imageUrl: Joi.string()
    .uri()
    .max(500)
    .required()
    .messages({
      'string.uri': 'Please provide a valid image URL',
      'any.required': 'Image URL is required',
    }),
});


