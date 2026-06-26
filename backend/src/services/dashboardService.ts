import { User } from '../models/User';
import { Post } from '../models/Post';
import { AppError } from '../errors';

export interface DashboardStats {
  totalUsers: number;
  totalAdmins: number;
  totalViewers: number;
  totalPosts: number;
}

export interface RecentPostAuthor {
  id: string;
  username: string;
  role: 'admin' | 'viewer';
}

export interface RecentPost {
  id: string;
  title: string;
  author: RecentPostAuthor;
  createdAt: string;
}

class DashboardService {
  async getStats(): Promise<DashboardStats> {
    try {
      const [userAggregation, totalPosts] = await Promise.all([
        User.aggregate<{ _id: string | null; count: number }>([
          {
            $group: {
              _id: '$role',
              count: { $sum: 1 },
            },
          },
        ]),
        Post.countDocuments(),
      ]);

      let totalUsers = 0;
      let totalAdmins = 0;
      let totalViewers = 0;

      for (const entry of userAggregation) {
        totalUsers += entry.count;
        if (entry._id === 'admin') {
          totalAdmins = entry.count;
        } else if (entry._id === 'viewer') {
          totalViewers = entry.count;
        }
      }

      return {
        totalUsers,
        totalAdmins,
        totalViewers,
        totalPosts,
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Failed to retrieve dashboard statistics', 500, false);
    }
  }

  async getRecentPosts(limit = 5): Promise<RecentPost[]> {
    try {
      const posts = await Post.find()
        .sort({ createdAt: -1 })
        .limit(limit)
        .populate('author', 'username role')
        .lean();

      return posts.map((post) => {
        const author = post.author as unknown as {
          _id: unknown;
          username: string;
          role: 'admin' | 'viewer';
        };

        return {
          id: (post._id as unknown as { toString(): string }).toString(),
          title: post.title,
          author: {
            id: author._id
              ? (author._id as unknown as { toString(): string }).toString()
              : '',
            username: author.username,
            role: author.role,
          },
          createdAt: post.createdAt.toISOString(),
        };
      });
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError('Failed to retrieve recent posts', 500, false);
    }
  }
}

export const dashboardService = new DashboardService();
