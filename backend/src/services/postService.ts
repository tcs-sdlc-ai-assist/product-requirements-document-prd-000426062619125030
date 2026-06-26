import mongoose from 'mongoose';
import { Post, IPostDocument } from '../models';
import { NotFoundError, ForbiddenError } from '../errors';
import { IPaginatedResponse } from '../types';

const AUTHOR_POPULATE_FIELDS = 'username role';

export class PostService {
  async getAllPosts(
    page: number,
    pageSize: number,
  ): Promise<IPaginatedResponse<IPostDocument>> {
    const skip = (page - 1) * pageSize;

    const [items, total] = await Promise.all([
      Post.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize)
        .populate('author', AUTHOR_POPULATE_FIELDS)
        .lean()
        .exec(),
      Post.countDocuments().exec(),
    ]);

    const serialized = items.map((doc) => this.serializePost(doc));

    return {
      items: serialized as unknown as IPostDocument[],
      total,
      page,
      pageSize,
    };
  }

  async getPostById(id: string): Promise<IPostDocument> {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new NotFoundError('Post not found');
    }

    const post = await Post.findById(id)
      .populate('author', AUTHOR_POPULATE_FIELDS)
      .exec();

    if (!post) {
      throw new NotFoundError('Post not found');
    }

    return post;
  }

  async createPost(
    title: string,
    content: string,
    authorId: string,
  ): Promise<IPostDocument> {
    const post = await Post.create({
      title,
      content,
      author: new mongoose.Types.ObjectId(authorId),
    });

    const populated = await post.populate('author', AUTHOR_POPULATE_FIELDS);
    return populated;
  }

  async updatePost(
    id: string,
    updates: { title?: string; content?: string },
    userId: string,
    userRole: 'admin' | 'viewer',
  ): Promise<IPostDocument> {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new NotFoundError('Post not found');
    }

    const post = await Post.findById(id).exec();

    if (!post) {
      throw new NotFoundError('Post not found');
    }

    this.checkOwnership(post, userId, userRole);

    if (updates.title !== undefined) {
      post.title = updates.title;
    }
    if (updates.content !== undefined) {
      post.content = updates.content;
    }

    await post.save();
    await post.populate('author', AUTHOR_POPULATE_FIELDS);

    return post;
  }

  async deletePost(
    id: string,
    userId: string,
    userRole: 'admin' | 'viewer',
  ): Promise<void> {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new NotFoundError('Post not found');
    }

    const post = await Post.findById(id).exec();

    if (!post) {
      throw new NotFoundError('Post not found');
    }

    this.checkOwnership(post, userId, userRole);

    await Post.findByIdAndDelete(id).exec();
  }

  private checkOwnership(
    post: IPostDocument,
    userId: string,
    userRole: 'admin' | 'viewer',
  ): void {
    if (userRole === 'admin') {
      return;
    }

    const authorId = post.author.toString();
    if (authorId !== userId) {
      throw new ForbiddenError('You do not have permission to modify this post');
    }
  }

  private serializePost(doc: Record<string, unknown>): Record<string, unknown> {
    const serialized = { ...doc };
    if (serialized._id) {
      serialized.id = (serialized._id as mongoose.Types.ObjectId).toString();
      delete serialized._id;
    }
    delete serialized.__v;

    if (
      serialized.author &&
      typeof serialized.author === 'object' &&
      !Array.isArray(serialized.author)
    ) {
      const author = serialized.author as Record<string, unknown>;
      if (author._id) {
        author.id = (author._id as mongoose.Types.ObjectId).toString();
        delete author._id;
      }
      delete author.__v;
      delete author.passwordHash;
      serialized.author = author;
    }

    return serialized;
  }
}

export const postService = new PostService();
