import { useEffect, useCallback } from 'react';
import { NavLink, Link } from 'react-router-dom';
import clsx from 'clsx';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const { isAuthenticated, isAdmin, logout } = useAuth();

  const handleEsc = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    },
    [onClose],
  );

  useEffect(() => {
    if (!open) return;
    document.addEventListener('keydown', handleEsc);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = '';
    };
  }, [open, handleEsc]);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    clsx(
      'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors duration-200',
      isActive
        ? 'bg-primary-500/10 text-primary-500'
        : 'text-foreground-muted hover:text-foreground hover:bg-surface-raised',
    );

  return (
    <>
      {/* Overlay */}
      <div
        className={clsx(
          'fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity duration-300 lg:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <aside
        className={clsx(
          'fixed left-0 top-0 z-50 flex h-full w-72 flex-col bg-surface border-r border-border shadow-hard transition-transform duration-300 ease-out lg:hidden',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
      >
        {/* Header */}
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          <Link
            to="/"
            onClick={onClose}
            className="flex items-center gap-2 text-lg font-bold text-foreground"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-6 w-6 text-primary-500"
              aria-hidden="true"
            >
              <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
              <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
            </svg>
            Blog Platform
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-lg p-2 text-foreground-muted transition-colors hover:bg-surface-raised hover:text-foreground"
            aria-label="Close menu"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Nav links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Mobile navigation">
          <div className="flex flex-col gap-1">
            <NavLink to="/" end className={navLinkClass} onClick={onClose}>
              Home
            </NavLink>
            <NavLink to="/posts" className={navLinkClass} onClick={onClose}>
              Blog
            </NavLink>
            {isAuthenticated && (
              <NavLink to="/posts/new" className={navLinkClass} onClick={onClose}>
                Create Post
              </NavLink>
            )}
            {isAdmin && (
              <>
                <NavLink to="/admin/dashboard" className={navLinkClass} onClick={onClose}>
                  Dashboard
                </NavLink>
                <NavLink to="/admin/users" className={navLinkClass} onClick={onClose}>
                  Users
                </NavLink>
              </>
            )}
          </div>
        </nav>

        {/* Footer auth actions */}
        <div className="border-t border-border p-4">
          {isAuthenticated ? (
            <div className="flex flex-col gap-2">
              <Link to="/profile" onClick={onClose}>
                <Button variant="secondary" size="sm" className="w-full">
                  Profile
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="sm"
                className="w-full"
                onClick={() => {
                  logout();
                  onClose();
                }}
              >
                Logout
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <Link to="/login" onClick={onClose}>
                <Button variant="primary" size="sm" className="w-full">
                  Login
                </Button>
              </Link>
              <Link to="/register" onClick={onClose}>
                <Button variant="secondary" size="sm" className="w-full">
                  Register
                </Button>
              </Link>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
