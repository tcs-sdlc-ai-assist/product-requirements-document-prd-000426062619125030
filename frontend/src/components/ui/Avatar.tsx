import { useState, useMemo } from 'react';
import clsx from 'clsx';

type AvatarSize = 'sm' | 'md' | 'lg';

interface AvatarProps {
  username: string;
  role?: 'admin' | 'viewer';
  size?: AvatarSize;
  className?: string;
}

const sizeMap: Record<AvatarSize, string> = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-lg',
};

const ringMap: Record<string, string> = {
  admin: 'ring-2 ring-primary-500 ring-offset-2 ring-offset-background',
  viewer: 'ring-2 ring-secondary-500 ring-offset-2 ring-offset-background',
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export function Avatar({
  username,
  role,
  size = 'md',
  className,
}: AvatarProps) {
  const [imgError, setImgError] = useState(false);
  const initials = useMemo(() => getInitials(username), [username]);
  const src = `/api/v1/avatar/${encodeURIComponent(username)}`;

  return (
    <span
      className={clsx(
        'relative inline-flex shrink-0 items-center justify-center rounded-full overflow-hidden',
        sizeMap[size],
        role && ringMap[role],
        className,
      )}
    >
      {imgError ? (
        <span
          aria-hidden="true"
          className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-primary-600 to-secondary-500 font-semibold text-white select-none"
        >
          {initials}
        </span>
      ) : (
        <img
          src={src}
          alt={username}
          onError={() => setImgError(true)}
          className="h-full w-full object-cover"
        />
      )}
    </span>
  );
}
