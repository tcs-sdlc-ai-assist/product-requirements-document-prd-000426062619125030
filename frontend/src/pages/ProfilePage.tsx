import { useAuth } from '../contexts/AuthContext';
import { Card, Avatar, StatusBadge, Skeleton } from '../components/ui';

function formatDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function ProfileSkeleton() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <Card className="w-full max-w-md p-8">
        <div className="flex flex-col items-center gap-5">
          <Skeleton className="rounded-full" width="3.5rem" height="3.5rem" />
          <Skeleton width="10rem" height="1.75rem" />
          <Skeleton width="5rem" height="1.5rem" className="rounded-full" />
          <Skeleton width="12rem" height="1rem" />
        </div>
      </Card>
    </div>
  );
}

export default function ProfilePage() {
  const { user, loading } = useAuth();

  if (loading) {
    return <ProfileSkeleton />;
  }

  if (!user) {
    return null;
  }

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <Card className="w-full max-w-md p-8">
        <div className="flex flex-col items-center gap-5">
          <Avatar username={user.username} role={user.role} size="lg" />

          <h2 className="text-2xl font-bold text-foreground">
            {user.username}
          </h2>

          <StatusBadge variant={user.role}>
            {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
          </StatusBadge>

          <p className="text-sm text-foreground-muted">
            Member since {formatDate(user.createdAt)}
          </p>
        </div>
      </Card>
    </div>
  );
}
