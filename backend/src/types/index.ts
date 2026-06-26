export interface IUser {
  id: string;
  username: string;
  role: 'admin' | 'viewer';
  createdAt: string;
  updatedAt: string;
}

export interface IPost {
  id: string;
  title: string;
  content: string;
  author: IUser | string;
  createdAt: string;
  updatedAt: string;
}

export interface IJwtPayload {
  userId: string;
  username: string;
  role: 'admin' | 'viewer';
}

export interface IApiError {
  error: string;
  message: string;
}

export interface IPaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

declare global {
  namespace Express {
    interface Request {
      user?: IJwtPayload;
    }
  }
}
