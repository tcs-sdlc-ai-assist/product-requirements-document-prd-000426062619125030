import { Request, Response, NextFunction } from 'express';

function stripDollarKeys(obj: unknown): unknown {
  if (obj === null || obj === undefined) {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => stripDollarKeys(item));
  }

  if (typeof obj === 'object') {
    const cleaned: Record<string, unknown> = {};
    for (const key of Object.keys(obj as Record<string, unknown>)) {
      if (!key.startsWith('$')) {
        cleaned[key] = stripDollarKeys((obj as Record<string, unknown>)[key]);
      }
    }
    return cleaned;
  }

  return obj;
}

export function sanitize(req: Request, _res: Response, next: NextFunction): void {
  if (req.body && typeof req.body === 'object') {
    req.body = stripDollarKeys(req.body);
  }

  if (req.query && typeof req.query === 'object') {
    req.query = stripDollarKeys(req.query) as typeof req.query;
  }

  if (req.params && typeof req.params === 'object') {
    req.params = stripDollarKeys(req.params) as typeof req.params;
  }

  next();
}
