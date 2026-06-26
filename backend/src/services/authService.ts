import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import { config } from '../config';
import { AuthError, ConflictError } from '../errors';
import { User, IUserDocument } from '../models/User';
import { IJwtPayload } from '../types';

function generateToken(user: IUserDocument): string {
  const payload: IJwtPayload = {
    userId: user._id.toString(),
    username: user.username,
    role: user.role,
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return jwt.sign({ ...payload }, config.jwtSecret, { expiresIn: config.jwtExpiry as any });
}

function toSafeUser(user: IUserDocument): { id: string; username: string; role: string } {
  return {
    id: user._id.toString(),
    username: user.username,
    role: user.role,
  };
}

export class AuthService {
  async login(
    username: string,
    password: string,
  ): Promise<{ token: string; user: { id: string; username: string; role: string } }> {
    const user = await User.findOne({ username: username.toLowerCase().trim() });
    if (!user) {
      throw new AuthError('Invalid credentials');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new AuthError('Invalid credentials');
    }

    const token = generateToken(user);
    return { token, user: toSafeUser(user) };
  }

  async register(
    username: string,
    password: string,
  ): Promise<{ token: string; user: { id: string; username: string; role: string } }> {
    const existing = await User.findOne({ username: username.toLowerCase().trim() });
    if (existing) {
      throw new ConflictError('Username already taken');
    }

    const passwordHash = await bcrypt.hash(password, config.bcryptCost);
    const user = await User.create({
      username: username.toLowerCase().trim(),
      passwordHash,
      role: 'viewer',
    });

    const token = generateToken(user);
    return { token, user: toSafeUser(user) };
  }
}

export const authService = new AuthService();
