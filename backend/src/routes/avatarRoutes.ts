import { Router, Request, Response, NextFunction } from 'express';

import { avatarService } from '../services/avatarService';

const router = Router();

router.get(
  '/:username',
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const svg = await avatarService.getAvatar(req.params.username);
      res.setHeader('Content-Type', 'image/svg+xml');
      res.status(200).send(svg);
    } catch (err) {
      next(err);
    }
  },
);

export default router;
