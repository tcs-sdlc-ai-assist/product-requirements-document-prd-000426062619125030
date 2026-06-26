import 'dotenv/config';
import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import { config } from './config';
import { connectDB } from './db/connection';
import { seedAdmin } from './services/seed';
import { sanitize } from './middleware/sanitize';
import { errorHandler } from './middleware/errorHandler';

import authRoutes from './routes/authRoutes';
import userRoutes from './routes/userRoutes';
import postRoutes from './routes/postRoutes';
import publicRoutes from './routes/publicRoutes';
import avatarRoutes from './routes/avatarRoutes';
import adminDashboardRoutes from './routes/adminDashboardRoutes';

const app = express();

// Global middleware (order matters)
app.use(helmet());
app.use(morgan('dev'));
app.use(
  cors({
    origin: config.allowedOrigins,
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(sanitize);

// Health endpoint — unversioned, no auth
app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

// API v1 routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/posts', postRoutes);
app.use('/api/v1/public', publicRoutes);
app.use('/api/v1/avatar', avatarRoutes);
app.use('/api/v1/admin/dashboard', adminDashboardRoutes);

// Error handler — must be last
app.use(errorHandler);

async function start(): Promise<void> {
  await connectDB();
  await seedAdmin();
  app.listen(config.port, () => {
    console.log(`Server running on port ${config.port}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
