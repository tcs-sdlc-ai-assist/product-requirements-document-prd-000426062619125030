import { Router, Request, Response, NextFunction } from 'express';

import { landingPageService } from '../services/landingPageService';

const router = Router();

router.get(
  '/landing',
  async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = await landingPageService.getLandingData();
      res.status(200).json(data);
    } catch (err) {
      next(err);
    }
  },
);

export default router;
