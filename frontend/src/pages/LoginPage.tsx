import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { Button, FormField, Alert } from '../components/ui';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(username, password);
      navigate('/posts');
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        setError('Invalid credentials');
      } else if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message ?? 'Login failed. Please try again.');
      } else {
        setError('An unexpected error occurred. Please try again.');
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
            <h1 className="text-xl font-bold text-foreground">Welcome back</h1>
            <p className="mt-1 text-sm text-foreground-muted">
              Sign in to your account to continue
            </p>
          </div>

          {/* Error alert */}
          {error && (
            <div className="mb-6">
              <Alert variant="error" dismissible>
                {error}
              </Alert>
            </div>
          )}

          {/* Demo credentials hint */}
          <div className="mb-6">
            <Alert variant="info">
              Demo: <span className="font-semibold">admin</span> /{' '}
              <span className="font-semibold">admin</span>
            </Alert>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <FormField
              label="Username"
              name="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              placeholder="Enter your username"
              disabled={loading}
            />

            <FormField
              label="Password"
              name="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Enter your password"
              disabled={loading}
            />

            <Button type="submit" loading={loading} className="mt-2 w-full">
              Sign In
            </Button>
          </form>

          {/* Register link */}
          <p className="mt-6 text-center text-sm text-foreground-muted">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="font-semibold text-primary-500 hover:text-primary-400 transition-colors"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
