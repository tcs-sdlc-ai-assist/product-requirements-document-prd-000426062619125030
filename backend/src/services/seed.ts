import bcrypt from 'bcryptjs';

import { config } from '../config';
import { User } from '../models/User';

export async function seedAdmin(): Promise<void> {
  try {
    const existing = await User.findOne({ username: 'admin' });
    if (existing) {
      console.log('[seed] Admin user already exists — skipping.');
      return;
    }

    const passwordHash = await bcrypt.hash('admin', config.bcryptCost);
    await User.create({
      username: 'admin',
      passwordHash,
      role: 'admin',
    });

    console.log('[seed] Admin user created successfully.');
  } catch (error) {
    console.error('[seed] Failed to seed admin user:', error);
  }
}
