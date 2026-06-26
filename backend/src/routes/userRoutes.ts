import { Router, Request, Response, NextFunction } from 'express';

import { authenticate, adminOnly } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createUserSchema } from '../validators/userValidators';
import { userService } from '../services/userService';

const router = Router();

router.get(
  '/',
  authenticate,
  adminOnly,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
      const pageSize = Math.min(50, Math.max(1, parseInt(req.query.pageSize as string, 10) || 10));
      const result = await userService.getAllUsers(page, pageSize);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  '/me',
  authenticate,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = await userService.getCurrentUser(req.user!.userId);
      res.status(200).json(user);
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  '/:id',
  authenticate,
  adminOnly,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = await userService.getUserById(req.params.id);
      res.status(200).json(user);
    } catch (err) {
      next(err);
    }
  },
);

router.post(
  '/',
  authenticate,
  adminOnly,
  validate(createUserSchema),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { username, password, role } = req.body;
      const user = await userService.createUser(username, password, role);
      res.status(201).json(user);
    } catch (err) {
      next(err);
    }
  },
);

router.delete(
  '/:id',
  authenticate,
  adminOnly,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await userService.deleteUser(req.params.id, req.user!.userId);
      res.status(200).json({ message: 'User deleted' });
    } catch (err) {
      next(err);
    }
  },
);

export default router;
