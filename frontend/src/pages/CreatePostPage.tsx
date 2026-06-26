import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { createPost } from '../api/client';
import { FormField, Button, Alert, useToast } from '../components/ui';
import clsx from 'clsx';

interface FormErrors {
  title?: string;
  content?: string;
}

function validate(title: string, content: string): FormErrors {
  const errors: FormErrors = {};
  if (!title.trim()) {
    errors.title = 'Title is required.';
  } else if (title.length > 100) {
    errors.title = 'Title must be 100 characters or fewer.';
  }
  if (!content.trim()) {
    errors.content = 'Content is required.';
  } else if (content.length > 5000) {
    errors.content = 'Content must be 5,000 characters or fewer.';
  }
  return errors;
}

export default function CreatePostPage() {
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setApiError(null);

      const validationErrors = validate(title, content);
      setErrors(validationErrors);
      if (Object.keys(validationErrors).length > 0) return;

      setSubmitting(true);
      try {
        const post = await createPost({ title: title.trim(), content: content.trim() });
        addToast({ type: 'success', message: 'Post created successfully!' });
        navigate(`/posts/${post.id}`);
      } catch (err) {
        if (axios.isAxiosError(err) && err.response?.data?.message) {
          setApiError(err.response.data.message as string);
        } else {
          setApiError('An unexpected error occurred. Please try again.');
        }
      } finally {
        setSubmitting(false);
      }
    },
    [title, content, addToast, navigate],
  );

  const contentInputId = 'field-content';
  const contentErrorId = `${contentInputId}-error`;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-3xl font-extrabold tracking-tight text-foreground">
        Create Post
      </h1>

      {apiError && (
        <Alert variant="error" dismissible className="mb-6">
          {apiError}
        </Alert>
      )}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        <FormField
          label="Title"
          name="title"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errors.title) {
              setErrors((prev) => ({ ...prev, title: undefined }));
            }
          }}
          error={errors.title}
          required
          placeholder="Enter post title"
          disabled={submitting}
        />

        {/* Textarea field (FormField only supports input) */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={contentInputId}
            className="text-sm font-medium text-foreground"
          >
            Content
            <span className="ml-1 text-error" aria-hidden="true">
              *
            </span>
          </label>

          <textarea
            id={contentInputId}
            name="content"
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              if (errors.content) {
                setErrors((prev) => ({ ...prev, content: undefined }));
              }
            }}
            placeholder="Write your post content…"
            disabled={submitting}
            rows={12}
            aria-required
            aria-invalid={!!errors.content}
            aria-describedby={errors.content ? contentErrorId : undefined}
            className={clsx(
              'w-full rounded-lg border bg-surface px-3 py-2 text-foreground transition-shadow duration-200 resize-y',
              'focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-ring',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              errors.content
                ? 'border-error focus:ring-error/50 focus:border-error'
                : 'border-border',
            )}
          />

          {errors.content && (
            <p id={contentErrorId} role="alert" className="text-sm text-error">
              {errors.content}
            </p>
          )}

          <p className="text-xs text-muted text-right">
            {content.length} / 5,000
          </p>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <Button
            type="submit"
            variant="primary"
            loading={submitting}
            disabled={submitting}
          >
            Publish Post
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={submitting}
            onClick={() => navigate('/posts')}
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
