import axios from 'axios';
import type {
  User,
  Post,
  LoginRequest,
  RegisterRequest,
  LoginResponse,
  PaginatedResponse,
  DashboardStats,
  RecentPost,
  LandingPageData,
  CreatePostRequest,
  UpdatePostRequest,
  CreateUserRequest,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? '';

const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/api/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: attach Bearer token from localStorage
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Auth endpoint paths that should NOT trigger a redirect on 401
const AUTH_ENDPOINTS = ['/auth/login', '/auth/register'];

// Response interceptor: on 401, clear token and redirect unless it's an auth endpoint
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      error.config?.url
    ) {
      const requestUrl = error.config.url;
      const isAuthEndpoint = AUTH_ENDPOINTS.some((path) =>
        requestUrl.includes(path),
      );

      if (!isAuthEndpoint) {
        localStorage.removeItem('authToken');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);

// ─── Auth ────────────────────────────────────────────────────────────────────

export async function login(data: LoginRequest): Promise<LoginResponse> {
  const response = await apiClient.post<LoginResponse>('/auth/login', data);
  return response.data;
}

export async function register(data: RegisterRequest): Promise<LoginResponse> {
  const response = await apiClient.post<LoginResponse>('/auth/register', data);
  return response.data;
}

export async function logout(): Promise<{ message: string }> {
  const response = await apiClient.post<{ message: string }>('/auth/logout');
  return response.data;
}

// ─── Users ───────────────────────────────────────────────────────────────────

export async function getUsers(
  page: number = 1,
  pageSize: number = 10,
): Promise<PaginatedResponse<User>> {
  const response = await apiClient.get<PaginatedResponse<User>>('/users', {
    params: { page, pageSize },
  });
  return response.data;
}

export async function getMe(): Promise<User> {
  const response = await apiClient.get<User>('/users/me');
  return response.data;
}

export async function getUserById(id: string): Promise<User> {
  const response = await apiClient.get<User>(`/users/${id}`);
  return response.data;
}

export async function createUser(data: CreateUserRequest): Promise<User> {
  const response = await apiClient.post<User>('/users', data);
  return response.data;
}

export async function deleteUser(id: string): Promise<{ message: string }> {
  const response = await apiClient.delete<{ message: string }>(`/users/${id}`);
  return response.data;
}

// ─── Posts ────────────────────────────────────────────────────────────────────

export async function getPosts(
  page: number = 1,
  pageSize: number = 10,
): Promise<PaginatedResponse<Post>> {
  const response = await apiClient.get<PaginatedResponse<Post>>('/posts', {
    params: { page, pageSize },
  });
  return response.data;
}

export async function getPostById(id: string): Promise<Post> {
  const response = await apiClient.get<Post>(`/posts/${id}`);
  return response.data;
}

export async function createPost(data: CreatePostRequest): Promise<Post> {
  const response = await apiClient.post<Post>('/posts', data);
  return response.data;
}

export async function updatePost(
  id: string,
  data: UpdatePostRequest,
): Promise<Post> {
  const response = await apiClient.put<Post>(`/posts/${id}`, data);
  return response.data;
}

export async function deletePost(id: string): Promise<{ message: string }> {
  const response = await apiClient.delete<{ message: string }>(`/posts/${id}`);
  return response.data;
}

// ─── Public ──────────────────────────────────────────────────────────────────

export async function getLandingPage(): Promise<LandingPageData> {
  const response = await apiClient.get<LandingPageData>('/public/landing');
  return response.data;
}

// ─── Admin Dashboard ─────────────────────────────────────────────────────────

export async function getDashboardStats(): Promise<DashboardStats> {
  const response = await apiClient.get<DashboardStats>(
    '/admin/dashboard/stats',
  );
  return response.data;
}

export async function getRecentPosts(
  limit: number = 5,
): Promise<RecentPost[]> {
  const response = await apiClient.get<{ recentPosts: RecentPost[] }>(
    '/admin/dashboard/recent-posts',
    { params: { limit } },
  );
  return response.data.recentPosts;
}

export default apiClient;
