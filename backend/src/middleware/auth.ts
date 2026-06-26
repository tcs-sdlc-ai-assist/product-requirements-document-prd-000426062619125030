import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { IJwtPayload, IApiError } from '../types';

export function authenticate(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    const body: IApiError = {
      error: 'UNAUTHORIZED',
      message: 'Missing or invalid authorization header',
    };
    res.status(401).json(body);
    return;
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, config.jwtSecret) as IJwtPayload;
    req.user = decoded;
    next();
  } catch (err) {
    const body: IApiError = {
      error: 'UNAUTHORIZED',
      message: 'Invalid or expired token',
    };
    res.status(401).json(body);
  }
}

export function adminOnly(req: Request, res: Response, next: NextFunction): void {
  if (!req.user || req.user.role !== 'admin') {
    const body: IApiError = {
      error: 'FORBIDDEN',
      message: 'Admin access required',
    };
    res.status(403).json(body);
    return;
  }

  next();
}
