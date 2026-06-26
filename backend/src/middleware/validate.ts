import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { IApiError } from '../types';

export function validate(schema: Joi.ObjectSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const message = error.details.map((d) => d.message).join('; ');
      const body: IApiError = {
        error: 'VALIDATION_ERROR',
        message,
      };
      res.status(400).json(body);
      return;
    }

    next();
  };
}
