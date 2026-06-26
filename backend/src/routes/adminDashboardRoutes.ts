import { Router, Request, Response, NextFunction } from 'express';

import { authenticate, adminOnly } from '../middleware/auth';
import { dashboardService } from '../services/dashboardService';

const router = Router();

router.get(
  '/stats',
  authenticate,
  adminOnly,
  async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const stats = await dashboardService.getStats();
      res.status(200).json(stats);
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  '/recent-posts',
  authenticate,
  adminOnly,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string, 10) || 5));
      const recentPosts = await dashboardService.getRecentPosts(limit);
      res.status(200).json({ recentPosts });
    } catch (err) {
      next(err);
    }
  },
);

export default router;
