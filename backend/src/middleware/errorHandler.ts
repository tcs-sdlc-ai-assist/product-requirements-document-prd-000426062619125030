import { ErrorRequestHandler } from 'express';
import { AppError } from '../errors';
import { IApiError } from '../types';

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    const body: IApiError = {
      error: getErrorCode(err.statusCode),
      message: err.message,
    };
    console.error(`[AppError] ${err.statusCode} - ${err.message}`);
    res.status(err.statusCode).json(body);
    return;
  }

  console.error('[UnhandledError]', err);

  const body: IApiError = {
    error: 'INTERNAL_ERROR',
    message: 'An unexpected error occurred',
  };
  res.status(500).json(body);
};

function getErrorCode(statusCode: number): string {
  switch (statusCode) {
    case 400:
      return 'BAD_REQUEST';
    case 401:
      return 'UNAUTHORIZED';
    case 403:
      return 'FORBIDDEN';
    case 404:
      return 'NOT_FOUND';
    case 409:
      return 'CONFLICT';
    case 422:
      return 'VALIDATION_ERROR';
    default:
      return 'INTERNAL_ERROR';
  }
}
