import { Post } from '../models';

const AUTHOR_POPULATE_FIELDS = 'username role';

export interface ILandingData {
  posts: Record<string, unknown>[];
  productInfo: {
    title: string;
    description: string;
    features: string[];
  };
}

export class LandingPageService {
  async getLandingData(): Promise<ILandingData> {
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .limit(3)
      .populate('author', AUTHOR_POPULATE_FIELDS)
      .exec();

    return {
      posts: posts.map((post) => post.toJSON()),
      productInfo: {
        title: 'Blog Platform',
        description:
          'A modern role-based blog platform built with cutting-edge technologies for seamless content creation and management.',
        features: [
          'Role-based access control',
          'Rich content management',
          'Admin dashboard with live stats',
          'Responsive design',
        ],
      },
    };
  }
}

export const landingPageService = new LandingPageService();
