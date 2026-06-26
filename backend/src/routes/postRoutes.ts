import { Router, Request, Response, NextFunction } from 'express';

import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createPostSchema, updatePostSchema } from '../validators/postValidators';
import { postService } from '../services/postService';

const router = Router();

router.get(
  '/',
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
      const pageSize = Math.min(50, Math.max(1, parseInt(req.query.pageSize as string, 10) || 10));
      const result = await postService.getAllPosts(page, pageSize);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  '/:id',
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const post = await postService.getPostById(req.params.id);
      res.status(200).json(post);
    } catch (err) {
      next(err);
    }
  },
);

router.post(
  '/',
  authenticate,
  validate(createPostSchema),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { title, content } = req.body;
      const post = await postService.createPost(title, content, req.user!.userId);
      res.status(201).json(post);
    } catch (err) {
      next(err);
    }
  },
);

router.put(
  '/:id',
  authenticate,
  validate(updatePostSchema),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { title, content } = req.body;
      const post = await postService.updatePost(
        req.params.id,
        { title, content },
        req.user!.userId,
        req.user!.role,
      );
      res.status(200).json(post);
    } catch (err) {
      next(err);
    }
  },
);

router.delete(
  '/:id',
  authenticate,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await postService.deletePost(req.params.id, req.user!.userId, req.user!.role);
      res.status(200).json({ message: 'Post deleted' });
    } catch (err) {
      next(err);
    }
  },
);

export default router;
