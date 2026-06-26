import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { getLandingPage } from '../api/client';
import { Card, Button, Avatar, LoadingSpinner, Skeleton } from '../components/ui';
import type { LandingPageData } from '../types';

const FEATURES = [
  {
    title: 'Role-Based Access',
    description:
      'Fine-grained permissions with admin and viewer roles to keep your content secure and organized.',
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-6 w-6"
        aria-hidden="true"
      >
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
  },
  {
    title: 'Content Management',
    description:
      'Create, edit, and publish posts with a streamlined editor. Manage your content library effortlessly.',
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-6 w-6"
        aria-hidden="true"
      >
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
      </svg>
    ),
  },
  {
    title: 'Admin Dashboard',
    description:
      'Monitor your platform with real-time stats, user management, and activity feeds at a glance.',
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-6 w-6"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="7" height="7" />
        <rect x="14" y="3" width="7" height="7" />
        <rect x="14" y="14" width="7" height="7" />
        <rect x="3" y="14" width="7" height="7" />
      </svg>
    ),
  },
  {
    title: 'Responsive Design',
    description:
      'A beautiful experience on every device — desktop, tablet, and mobile — with a modern, polished UI.',
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-6 w-6"
        aria-hidden="true"
      >
        <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
        <line x1="8" y1="21" x2="16" y2="21" />
        <line x1="12" y1="17" x2="12" y2="21" />
      </svg>
    ),
  },
];

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function getExcerpt(content: string, maxLen = 150): string {
  if (content.length <= maxLen) return content;
  return content.slice(0, maxLen).trimEnd() + '…';
}

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const [data, setData] = useState<LandingPageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchLanding() {
      try {
        const result = await getLandingPage();
        if (!cancelled) {
          setData(result);
        }
      } catch (err) {
        if (!cancelled) {
          if (axios.isAxiosError(err)) {
            setError(err.response?.data?.message ?? 'Failed to load content');
          } else {
            setError('Failed to load content');
          }
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchLanding();

    return () => {
      cancelled = true;
    };
  }, []);

  const ctaPath = isAuthenticated ? '/posts' : '/register';
  const posts = data?.posts?.slice(0, 3) ?? [];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-600 to-secondary-500">
        {/* Decorative blurred circles */}
        <div
          className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-white/10 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-white/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative mx-auto flex max-w-5xl flex-col items-center gap-8 px-6 py-24 text-center sm:py-32 lg:py-40">
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
            Your Ideas, Beautifully Published
          </h1>
          <p className="max-w-2xl text-lg text-white/80 sm:text-xl">
            A modern publishing platform with role-based access, powerful content
            management, and a polished admin dashboard — all in one place.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link to={ctaPath}>
              <Button variant="secondary" size="lg">
                Get Started
              </Button>
            </Link>
            {!isAuthenticated && (
              <Link to="/login">
                <Button variant="ghost" size="lg" className="text-white hover:bg-white/10">
                  Login
                </Button>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-6 py-20 lg:py-28">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Everything You Need
          </h2>
          <p className="mt-3 text-foreground-muted">
            Powerful features to publish, manage, and grow your content.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => (
            <Card key={feature.title} className="p-6" hoverable>
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-secondary-500 text-white shadow-medium">
                {feature.icon}
              </div>
              <h3 className="mb-2 text-lg font-semibold">{feature.title}</h3>
              <p className="text-sm text-foreground-muted leading-relaxed">
                {feature.description}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* ── Latest Posts ──────────────────────────────────────────── */}
      <section className="bg-surface-raised/50 py-20 lg:py-28">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Latest Posts
            </h2>
            <p className="mt-3 text-foreground-muted">
              Discover what our community is publishing.
            </p>
          </div>

          {loading && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="p-6">
                  <Skeleton className="mb-4 h-5 w-3/4" />
                  <Skeleton className="mb-2 h-4 w-full" />
                  <Skeleton className="mb-4 h-4 w-5/6" />
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </Card>
              ))}
            </div>
          )}

          {!loading && error && (
            <div className="flex justify-center">
              <p className="text-foreground-muted">{error}</p>
            </div>
          )}

          {!loading && !error && posts.length === 0 && (
            <div className="flex justify-center">
              <p className="text-foreground-muted">No posts yet. Be the first to publish!</p>
            </div>
          )}

          {!loading && !error && posts.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <Link key={post.id} to={`/posts/${post.id}`} className="group">
                  <Card className="flex h-full flex-col p-6" hoverable>
                    <h3 className="mb-2 text-lg font-semibold group-hover:text-primary-500 transition-colors">
                      {post.title}
                    </h3>
                    <p className="mb-4 flex-1 text-sm text-foreground-muted leading-relaxed">
                      {getExcerpt(post.content)}
                    </p>
                    <div className="flex items-center gap-3 border-t border-border pt-4">
                      <Avatar username={post.author.username} size="sm" />
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">{post.author.username}</span>
                        <span className="text-xs text-foreground-muted">
                          {formatDate(post.createdAt)}
                        </span>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}

          {!loading && !error && posts.length > 0 && (
            <div className="mt-10 flex justify-center">
              <Link to="/posts">
                <Button variant="secondary">View All Posts</Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────── */}
      <footer className="border-t border-border bg-surface py-8">
        <div className="mx-auto max-w-6xl px-6 text-center text-sm text-foreground-muted">
          &copy; {new Date().getFullYear()} BlogPlatform. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
