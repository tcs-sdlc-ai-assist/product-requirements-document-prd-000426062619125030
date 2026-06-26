export interface User {
  id: string;
  username: string;
  role: 'admin' | 'viewer';
  createdAt: string;
  updatedAt: string;
}

export interface PostAuthor {
  id: string;
  username: string;
  role: string;
}

export interface Post {
  id: string;
  title: string;
  content: string;
  author: PostAuthor;
  createdAt: string;
  updatedAt: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface ApiError {
  error: string;
  message: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface DashboardStats {
  totalUsers: number;
  totalAdmins: number;
  totalViewers: number;
  totalPosts: number;
}

export interface RecentPost {
  id: string;
  title: string;
  author: PostAuthor;
  createdAt: string;
}

export interface LandingPageData {
  posts: Post[];
  productInfo: {
    title: string;
    description: string;
    features: string[];
  };
}

export interface CreatePostRequest {
  title: string;
  content: string;
}

export interface UpdatePostRequest {
  title?: string;
  content?: string;
}

export interface CreateUserRequest {
  username: string;
  password: string;
  role: 'admin' | 'viewer';
}
