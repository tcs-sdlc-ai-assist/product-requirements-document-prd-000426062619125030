import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import type { DashboardStats, RecentPost } from '../types';
import { getDashboardStats, getRecentPosts } from '../api/client';
import { Card, Skeleton, Alert, Button, Avatar } from '../components/ui';

/* ── Stat card icon SVGs ── */

function UsersIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-8 w-8"
      aria-hidden="true"
    >
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-8 w-8"
      aria-hidden="true"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-8 w-8"
      aria-hidden="true"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function FileTextIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-8 w-8"
      aria-hidden="true"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  );
}

/* ── Stat card accent colors ── */

const statCards = [
  {
    key: 'totalUsers' as const,
    label: 'Total Users',
    icon: <UsersIcon />,
    gradient: 'from-primary-500 to-primary-600',
    iconColor: 'text-primary-500',
  },
  {
    key: 'totalAdmins' as const,
    label: 'Total Admins',
    icon: <ShieldIcon />,
    gradient: 'from-amber-500 to-amber-600',
    iconColor: 'text-amber-500',
  },
  {
    key: 'totalViewers' as const,
    label: 'Total Viewers',
    icon: <EyeIcon />,
    gradient: 'from-emerald-500 to-emerald-600',
    iconColor: 'text-emerald-500',
  },
  {
    key: 'totalPosts' as const,
    label: 'Total Posts',
    icon: <FileTextIcon />,
    gradient: 'from-secondary-500 to-secondary-600',
    iconColor: 'text-secondary-500',
  },
];

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentPosts, setRecentPosts] = useState<RecentPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsData, postsData] = await Promise.all([
        getDashboardStats(),
        getRecentPosts(5),
      ]);
      setStats(statsData);
      setRecentPosts(postsData);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load dashboard data';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-muted">
          Overview of your platform at a glance.
        </p>
      </div>

      {/* Error state */}
      {error && (
        <Alert variant="error">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span>{error}</span>
            <Button variant="secondary" size="sm" onClick={fetchData}>
              Retry
            </Button>
          </div>
        </Alert>
      )}

      {/* KPI stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => (
          <Card key={card.key} className="relative overflow-hidden">
            {/* Gradient accent top bar */}
            <div
              className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${card.gradient}`}
            />
            <div className="flex items-center gap-4 p-5 pt-6">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-surface-raised ${card.iconColor}`}
              >
                {card.icon}
              </div>
              <div className="min-w-0">
                {loading || !stats ? (
                  <>
                    <Skeleton height="2rem" className="mb-1 w-16" />
                    <Skeleton height="0.875rem" className="w-24" />
                  </>
                ) : (
                  <>
                    <p className="text-2xl font-bold text-foreground">
                      {stats[card.key].toLocaleString()}
                    </p>
                    <p className="text-sm text-muted">{card.label}</p>
                  </>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Recent posts */}
      <div>
        <h2 className="mb-4 text-lg font-semibold text-foreground">
          Recent Posts
        </h2>

        <Card className="divide-y divide-border">
          {loading ? (
            Array.from({ length: 5 }, (_, i) => (
              <div key={`skeleton-${i}`} className="flex items-center gap-4 p-4">
                <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton height="1rem" className="w-3/5" />
                  <Skeleton height="0.75rem" className="w-2/5" />
                </div>
              </div>
            ))
          ) : recentPosts.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-muted">
              No posts yet.
            </div>
          ) : (
            recentPosts.map((post) => (
              <Link
                key={post.id}
                to={`/posts/${post.id}`}
                className="flex items-center gap-4 p-4 transition-colors duration-150 hover:bg-surface-raised/50"
              >
                <Avatar
                  username={post.author.username}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-foreground">
                    {post.title}
                  </p>
                  <p className="text-xs text-muted">
                    {post.author.username} &middot; {formatDate(post.createdAt)}
                  </p>
                </div>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4 shrink-0 text-muted"
                  aria-hidden="true"
                >
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </Link>
            ))
          )}
        </Card>
      </div>
    </div>
  );
}
