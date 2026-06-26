import { User } from '../models';
import { NotFoundError } from '../errors';

const ADMIN_PRIMARY_COLOR = '#6366f1';
const ADMIN_BG_COLOR = '#e0e7ff';
const VIEWER_PRIMARY_COLOR = '#10b981';
const VIEWER_BG_COLOR = '#d1fae5';

export class AvatarService {
  async getAvatar(username: string): Promise<string> {
    const user = await User.findOne({ username: username.toLowerCase() }).exec();

    if (!user) {
      throw new NotFoundError('User not found');
    }

    return this.generateSvg(user.username, user.role);
  }

  generateSvg(username: string, role: 'admin' | 'viewer'): string {
    const initials = this.getInitials(username);
    const isAdmin = role === 'admin';
    const bgColor = isAdmin ? ADMIN_BG_COLOR : VIEWER_BG_COLOR;
    const primaryColor = isAdmin ? ADMIN_PRIMARY_COLOR : VIEWER_PRIMARY_COLOR;

    const icon = isAdmin
      ? this.getShieldIcon(primaryColor)
      : this.getUserIcon(primaryColor);

    return `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
  <circle cx="60" cy="60" r="60" fill="${bgColor}" />
  <circle cx="60" cy="60" r="50" fill="${primaryColor}" opacity="0.15" />
  <text x="60" y="68" font-family="Arial, Helvetica, sans-serif" font-size="36" font-weight="bold" fill="${primaryColor}" text-anchor="middle" dominant-baseline="middle">${this.escapeXml(initials)}</text>
  <g transform="translate(80, 80) scale(0.5)">${icon}</g>
</svg>`;
  }

  private getInitials(username: string): string {
    const cleaned = username.trim();
    if (cleaned.length === 0) {
      return '?';
    }
    return cleaned.substring(0, 2).toUpperCase();
  }

  private escapeXml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  private getShieldIcon(color: string): string {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  <path d="M12 8l2 2-2 2-2-2 2-2z"/>
</svg>`;
  }

  private getUserIcon(color: string): string {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
  <circle cx="12" cy="7" r="4"/>
</svg>`;
  }
}

export const avatarService = new AvatarService();
