import { useState, useEffect, useMemo, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getPosts } from '../api/client';
import {
  Card,
  Avatar,
  SearchBar,
  Pagination,
  Button,
  Skeleton,
  EmptyState,
} from '../components/ui';
import type { Post, PaginatedResponse } from '../types';

const PAGE_SIZE = 9;

function formatDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function getExcerpt(content: string, maxLength = 150): string {
  if (content.length <= maxLength) return content;
  return content.slice(0, maxLength).trimEnd() + '…';
}

function SkeletonCard() {
  return (
    <Card className="flex flex-col p-6">
      <Skeleton className="mb-4" height="1.5rem" width="80%" />
      <Skeleton className="mb-2" height="1rem" />
      <Skeleton className="mb-4" height="1rem" width="60%" />
      <div className="mt-auto flex items-center gap-3 pt-4 border-t border-border">
        <Skeleton className="rounded-full" width="2rem" height="2rem" />
        <div className="flex flex-col gap-1">
          <Skeleton width="5rem" height="0.75rem" />
          <Skeleton width="4rem" height="0.75rem" />
        </div>
      </div>
    </Card>
  );
}

export default function BlogListPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [posts, setPosts] = useState<Post[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const fetchPosts = useCallback(async (currentPage: number) => {
    setLoading(true);
    setError(null);
    try {
      const data: PaginatedResponse<Post> = await getPosts(currentPage, PAGE_SIZE);
      setPosts(data.items ?? []);
      setTotal(data.total ?? 0);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load posts';
      setError(message);
      setPosts([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts(page);
  }, [page, fetchPosts]);

  const filteredPosts = useMemo(() => {
    if (!search.trim()) return posts;
    const q = search.toLowerCase();
    return posts.filter((p) => p.title.toLowerCase().includes(q));
  }, [posts, search]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const handlePageChange = useCallback((newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
            Blog
          </h1>
          <p className="mt-1 text-sm text-muted">
            Discover the latest posts from our community
          </p>
        </div>

        {isAuthenticated && (
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/posts/new')}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 4v16m8-8H4"
              />
            </svg>
            Create Post
          </Button>
        )}
      </div>

      {/* Search */}
      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search posts by title…"
        className="mb-8 max-w-md"
      />

      {/* Error state */}
      {error && !loading && (
        <div className="flex flex-col items-center py-16">
          <p className="text-sm text-error mb-4">{error}</p>
          <Button variant="secondary" size="sm" onClick={() => fetchPosts(page)}>
            Retry
          </Button>
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: PAGE_SIZE }, (_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && filteredPosts.length === 0 && (
        <EmptyState
          title={search ? 'No matching posts' : 'No posts yet'}
          description={
            search
              ? 'Try adjusting your search query.'
              : 'Be the first to share something with the community.'
          }
          action={
            isAuthenticated && !search
              ? {
                  label: 'Create Post',
                  onClick: () => navigate('/posts/new'),
                }
              : undefined
          }
        />
      )}

      {/* Post grid */}
      {!loading && !error && filteredPosts.length > 0 && (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPosts.map((post) => (
              <Card
                key={post.id}
                hoverable
                className="flex flex-col p-6"
              >
                <h2 className="mb-2 text-lg font-bold text-foreground line-clamp-2">
                  {post.title}
                </h2>
                <p className="mb-4 flex-1 text-sm text-muted leading-relaxed">
                  {getExcerpt(post.content)}
                </p>

                <div className="mt-auto flex items-center justify-between border-t border-border pt-4">
                  <div className="flex items-center gap-2">
                    <Avatar
                      username={post.author.username}
                      role={post.author.role as 'admin' | 'viewer'}
                      size="sm"
                    />
                    <div className="flex flex-col">
                      <span className="text-xs font-medium text-foreground">
                        {post.author.username}
                      </span>
                      <span className="text-xs text-muted">
                        {formatDate(post.createdAt)}
                      </span>
                    </div>
                  </div>

                  <Link
                    to={`/posts/${post.id}`}
                    className="text-sm font-semibold text-primary-500 hover:text-primary-400 transition-colors"
                  >
                    Read more →
                  </Link>
                </div>
              </Card>
            ))}
          </div>

          {/* Pagination */}
          {!search && totalPages > 1 && (
            <div className="mt-10 flex justify-center">
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
