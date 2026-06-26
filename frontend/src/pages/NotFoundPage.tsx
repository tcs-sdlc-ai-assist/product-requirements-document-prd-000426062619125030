import { Link } from 'react-router-dom';
import { Button } from '../components/ui';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <p className="text-8xl font-extrabold tracking-tight bg-gradient-to-br from-primary-600 to-secondary-500 bg-clip-text text-transparent sm:text-9xl">
        404
      </p>

      <h1 className="mt-4 text-3xl font-bold text-foreground sm:text-4xl">
        Page Not Found
      </h1>

      <p className="mt-3 max-w-md text-foreground-muted">
        Sorry, we couldn&apos;t find the page you&apos;re looking for. It may
        have been moved or no longer exists.
      </p>

      <Link to="/" className="mt-8">
        <Button variant="primary" size="lg">
          Go Home
        </Button>
      </Link>
    </div>
  );
}
