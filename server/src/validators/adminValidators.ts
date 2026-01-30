/**
 * Admin Validators
 * Joi validation schemas for admin endpoints
 */

import Joi from 'joi';

export const updateStatusSchema = Joi.object({
  status: Joi.string()
    .valid('active', 'suspended', 'deleted', 'pending')
    .required()
    .messages({
      'any.required': 'Status is required',
      'any.only': 'Status must be one of: active, suspended, deleted, pending',
    }),
  reason: Joi.string().max(500).optional(),
});

export const updateRoleSchema = Joi.object({
  role: Joi.string()
    .valid('personal', 'business', 'enterprise')
    .required()
    .messages({
      'any.required': 'Role is required',
      'any.only': 'Role must be one of: personal, business, enterprise',
    }),
});



