import Joi from 'joi';

export const createUserSchema = Joi.object({
  username: Joi.string().min(3).max(30).alphanum().required().messages({
    'string.empty': 'Username is required',
    'string.min': 'Username must be at least 3 characters',
    'string.max': 'Username must be at most 30 characters',
    'string.alphanum': 'Username must only contain alphanumeric characters',
    'any.required': 'Username is required',
  }),
  password: Joi.string().min(6).required().messages({
    'string.empty': 'Password is required',
    'string.min': 'Password must be at least 6 characters',
    'any.required': 'Password is required',
  }),
  role: Joi.string().valid('admin', 'viewer').required().messages({
    'any.only': 'Role must be either admin or viewer',
    'any.required': 'Role is required',
  }),
});

export const updateUserSchema = Joi.object({
  username: Joi.string().min(3).max(30).alphanum().messages({
    'string.min': 'Username must be at least 3 characters',
    'string.max': 'Username must be at most 30 characters',
    'string.alphanum': 'Username must only contain alphanumeric characters',
  }),
  password: Joi.string().min(6).messages({
    'string.min': 'Password must be at least 6 characters',
  }),
  role: Joi.string().valid('admin', 'viewer').messages({
    'any.only': 'Role must be either admin or viewer',
  }),
}).min(1).messages({
  'object.min': 'At least one field must be provided for update',
});
