import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { Button, FormField, Alert } from '../components/ui';

interface FormErrors {
  username?: string;
  password?: string;
  confirmPassword?: string;
}

function validate(
  username: string,
  password: string,
  confirmPassword: string,
): FormErrors {
  const errors: FormErrors = {};

  if (!username.trim()) {
    errors.username = 'Username is required';
  }

  if (!password) {
    errors.password = 'Password is required';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your password';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match';
  }

  return errors;
}

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setApiError(null);

    const errors = validate(username, password, confirmPassword);
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    setLoading(true);

    try {
      await register(username, password);
      navigate('/posts');
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setApiError(
          err.response?.data?.message ?? 'Registration failed. Please try again.',
        );
      } else {
        setApiError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary-600 to-secondary-500 px-4 py-12">
      {/* Decorative blurred circles */}
      <div
        className="pointer-events-none fixed -top-32 -left-32 h-96 w-96 rounded-full bg-white/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed -bottom-32 -right-32 h-96 w-96 rounded-full bg-white/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative w-full max-w-md">
        <div className="rounded-2xl border border-border bg-surface p-8 shadow-hard">
          {/* Header */}
          <div className="mb-8 text-center">
            <Link
              to="/"
              className="mb-4 inline-block text-2xl font-extrabold tracking-tight text-foreground"
            >
              BlogPlatform
            </Link>
            <h1 className="text-xl font-bold text-foreground">Create your account</h1>
            <p className="mt-1 text-sm text-foreground-muted">
              Join the community and start publishing
            </p>
          </div>

          {/* API error alert */}
          {apiError && (
            <div className="mb-6">
              <Alert variant="error" dismissible>
                {apiError}
              </Alert>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <FormField
              label="Username"
              name="username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (fieldErrors.username) {
                  setFieldErrors((prev) => ({ ...prev, username: undefined }));
                }
              }}
              error={fieldErrors.username}
              required
              placeholder="Choose a username"
              disabled={loading}
            />

            <FormField
              label="Password"
              name="password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }
              }}
              error={fieldErrors.password}
              required
              placeholder="At least 6 characters"
              disabled={loading}
            />

            <FormField
              label="Confirm Password"
              name="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (fieldErrors.confirmPassword) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    confirmPassword: undefined,
                  }));
                }
              }}
              error={fieldErrors.confirmPassword}
              required
              placeholder="Re-enter your password"
              disabled={loading}
            />

            <Button type="submit" loading={loading} className="mt-2 w-full">
              Create Account
            </Button>
          </form>

          {/* Login link */}
          <p className="mt-6 text-center text-sm text-foreground-muted">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-primary-500 hover:text-primary-400 transition-colors"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
