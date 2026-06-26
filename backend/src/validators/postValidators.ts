import Joi from 'joi';

export const createPostSchema = Joi.object({
  title: Joi.string().trim().max(100).required().messages({
    'string.empty': 'Title is required',
    'string.max': 'Title must be at most 100 characters',
    'any.required': 'Title is required',
  }),
  content: Joi.string().trim().max(5000).required().messages({
    'string.empty': 'Content is required',
    'string.max': 'Content must be at most 5000 characters',
    'any.required': 'Content is required',
  }),
});

export const updatePostSchema = Joi.object({
  title: Joi.string().trim().max(100).optional().messages({
    'string.empty': 'Title cannot be empty',
    'string.max': 'Title must be at most 100 characters',
  }),
  content: Joi.string().trim().max(5000).optional().messages({
    'string.empty': 'Content cannot be empty',
    'string.max': 'Content must be at most 5000 characters',
  }),
});
