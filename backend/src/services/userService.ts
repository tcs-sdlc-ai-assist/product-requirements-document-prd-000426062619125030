import bcrypt from 'bcryptjs';

import { config } from '../config';
import { ConflictError, ForbiddenError, NotFoundError } from '../errors';
import { User, IUserDocument } from '../models/User';
import { IPaginatedResponse, IUser } from '../types';

export class UserService {
  async getAllUsers(page: number, pageSize: number): Promise<IPaginatedResponse<IUser>> {
    const skip = (page - 1) * pageSize;

    const [users, total] = await Promise.all([
      User.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize)
        .lean(),
      User.countDocuments(),
    ]);

    const items: IUser[] = users.map((u) => ({
      id: u._id.toString(),
      username: u.username,
      role: u.role,
      createdAt: u.createdAt.toISOString(),
      updatedAt: u.updatedAt.toISOString(),
    }));

    return { items, total, page, pageSize };
  }

  async getUserById(id: string): Promise<IUser> {
    const user = await User.findById(id).lean();
    if (!user) {
      throw new NotFoundError('User not found');
    }

    return {
      id: user._id.toString(),
      username: user.username,
      role: user.role,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }

  async getCurrentUser(userId: string): Promise<IUser> {
    return this.getUserById(userId);
  }

  async createUser(
    username: string,
    password: string,
    role: 'admin' | 'viewer',
  ): Promise<IUser> {
    const existing = await User.findOne({ username: username.toLowerCase().trim() });
    if (existing) {
      throw new ConflictError('Username already taken');
    }

    const passwordHash = await bcrypt.hash(password, config.bcryptCost);
    const user = await User.create({
      username: username.toLowerCase().trim(),
      passwordHash,
      role,
    });

    return {
      id: user._id.toString(),
      username: user.username,
      role: user.role,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }

  async deleteUser(userId: string, requestingUserId: string): Promise<void> {
    const user = await User.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    if (user.username === 'admin') {
      throw new ForbiddenError('Cannot delete the seeded admin user');
    }

    if (userId === requestingUserId) {
      throw new ForbiddenError('Cannot delete your own account');
    }

    await User.findByIdAndDelete(userId);
  }
}

export const userService = new UserService();
