import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { getPostById, deletePost } from '../api/client';
import {
  Card,
  Avatar,
  StatusBadge,
  Button,
  ConfirmDialog,
  Skeleton,
  useToast,
} from '../components/ui';
import type { Post } from '../types';

function formatDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function PostDetailSkeleton() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <Skeleton className="mb-4" height="2.5rem" width="70%" />
      <div className="mb-6 flex items-center gap-3">
        <Skeleton className="rounded-full" width="2.5rem" height="2.5rem" />
        <div className="flex flex-col gap-1">
          <Skeleton width="6rem" height="0.875rem" />
          <Skeleton width="4rem" height="0.75rem" />
        </div>
      </div>
      <Card className="p-6 sm:p-8">
        <Skeleton className="mb-3" height="1rem" />
        <Skeleton className="mb-3" height="1rem" />
        <Skeleton className="mb-3" height="1rem" width="90%" />
        <Skeleton className="mb-3" height="1rem" width="75%" />
        <Skeleton height="1rem" width="50%" />
      </Card>
    </div>
  );
}

export default function PostDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToast } = useToast();

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!id) return;

    let cancelled = false;

    async function fetchPost() {
      setLoading(true);
      setNotFound(false);
      try {
        const data = await getPostById(id!);
        if (!cancelled) {
          setPost(data);
        }
      } catch (err) {
        if (!cancelled) {
          if (axios.isAxiosError(err) && err.response?.status === 404) {
            setNotFound(true);
          } else {
            addToast({
              type: 'error',
              message: 'Failed to load post. Please try again.',
            });
          }
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchPost();

    return () => {
      cancelled = true;
    };
  }, [id, addToast]);

  const isOwner = user !== null && post !== null && user.id === post.author.id;
  const canEdit = isOwner || (user?.role === 'admin');

  const handleDelete = useCallback(async () => {
    if (!id) return;
    setDeleting(true);
    try {
      await deletePost(id);
      addToast({ type: 'success', message: 'Post deleted successfully.' });
      navigate('/posts');
    } catch {
      addToast({ type: 'error', message: 'Failed to delete post.' });
    } finally {
      setDeleting(false);
      setDeleteDialogOpen(false);
    }
  }, [id, addToast, navigate]);

  if (loading) {
    return <PostDetailSkeleton />;
  }

  if (notFound || !post) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h1 className="text-4xl font-extrabold text-foreground mb-2">404</h1>
        <p className="text-muted mb-6">
          The post you&apos;re looking for doesn&apos;t exist or has been removed.
        </p>
        <Button variant="secondary" size="sm" onClick={() => navigate('/posts')}>
          Back to Blog
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Back link */}
      <Link
        to="/posts"
        className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-foreground transition-colors"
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
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Back to Blog
      </Link>

      {/* Title */}
      <h1 className="mb-4 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
        {post.title}
      </h1>

      {/* Author info */}
      <div className="mb-6 flex items-center gap-3">
        <Avatar
          username={post.author.username}
          role={post.author.role as 'admin' | 'viewer'}
          size="md"
        />
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-foreground">
              {post.author.username}
            </span>
            <StatusBadge
              variant={post.author.role === 'admin' ? 'admin' : 'viewer'}
              size="sm"
            >
              {post.author.role}
            </StatusBadge>
          </div>
          <span className="text-xs text-muted">{formatDate(post.createdAt)}</span>
        </div>
      </div>

      {/* Actions */}
      {canEdit && (
        <div className="mb-6 flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate(`/posts/${post.id}/edit`)}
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
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
            Edit
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => setDeleteDialogOpen(true)}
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
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
            Delete
          </Button>
        </div>
      )}

      {/* Content */}
      <Card className="p-6 sm:p-8">
        <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap text-foreground leading-relaxed">
          {post.content}
        </div>
      </Card>

      {/* Delete confirmation */}
      <ConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDelete}
        title="Delete Post"
        message="Are you sure you want to delete this post? This action cannot be undone."
        confirmLabel="Delete"
        confirmVariant="danger"
        loading={deleting}
      />
    </div>
  );
}
