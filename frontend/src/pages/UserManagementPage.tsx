import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import type { User, CreateUserRequest } from '../types';
import { getUsers, createUser, deleteUser } from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import {
  DataTable,
  Modal,
  FormField,
  Button,
  Avatar,
  StatusBadge,
  ConfirmDialog,
  Alert,
  useToast,
} from '../components/ui';

const PAGE_SIZE = 10;

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function getApiErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as Record<string, unknown> | undefined;
    if (data && typeof data.message === 'string') return data.message;
    if (data && typeof data.error === 'string') return data.error;
  }
  if (err instanceof Error) return err.message;
  return 'An unexpected error occurred';
}

export default function UserManagementPage() {
  const { user: currentUser } = useAuth();
  const { addToast } = useToast();

  /* ── User list state ── */
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getUsers(page, PAGE_SIZE);
      setUsers(response.items);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  /* ── Create user modal state ── */
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState<CreateUserRequest>({
    username: '',
    password: '',
    role: 'viewer',
  });
  const [createError, setCreateError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const handleCreateChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { name, value } = e.target;
      setCreateForm((prev) => ({ ...prev, [name]: value }));
    },
    [],
  );

  const handleCreateSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setCreateError(null);
      setCreating(true);
      try {
        await createUser(createForm);
        setCreateOpen(false);
        setCreateForm({ username: '', password: '', role: 'viewer' });
        addToast({ type: 'success', message: 'User created successfully' });
        fetchUsers();
      } catch (err) {
        setCreateError(getApiErrorMessage(err));
      } finally {
        setCreating(false);
      }
    },
    [createForm, addToast, fetchUsers],
  );

  const handleCreateClose = useCallback(() => {
    setCreateOpen(false);
    setCreateError(null);
    setCreateForm({ username: '', password: '', role: 'viewer' });
  }, []);

  /* ── Delete user confirm state ── */
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteUser(deleteTarget.id);
      setDeleteTarget(null);
      addToast({ type: 'success', message: 'User deleted successfully' });
      fetchUsers();
    } catch (err) {
      addToast({ type: 'error', message: getApiErrorMessage(err) });
    } finally {
      setDeleting(false);
    }
  }, [deleteTarget, addToast, fetchUsers]);

  /* ── DataTable columns ── */
  const columns = [
    {
      key: 'username' as const,
      label: 'User',
      render: (_val: unknown, row: User) => (
        <div className="flex items-center gap-3">
          <Avatar username={row.username} role={row.role} size="sm" />
          <span className="font-medium text-foreground">{row.username}</span>
        </div>
      ),
    },
    {
      key: 'role' as const,
      label: 'Role',
      sortable: true,
      render: (_val: unknown, row: User) => (
        <StatusBadge variant={row.role} size="sm">
          {row.role}
        </StatusBadge>
      ),
    },
    {
      key: 'createdAt' as const,
      label: 'Created',
      sortable: true,
      render: (_val: unknown, row: User) => (
        <span className="text-sm text-muted">{formatDate(row.createdAt)}</span>
      ),
    },
    {
      key: 'id' as const,
      label: 'Actions',
      render: (_val: unknown, row: User) => {
        const isSeededAdmin = row.username === 'admin';
        const isSelf = currentUser?.id === row.id;
        const isDisabled = isSeededAdmin || isSelf;

        return (
          <Button
            variant="danger"
            size="sm"
            disabled={isDisabled}
            onClick={(e) => {
              e.stopPropagation();
              setDeleteTarget(row);
            }}
          >
            Delete
          </Button>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
            User Management
          </h1>
          <p className="mt-1 text-sm text-muted">
            Manage platform users and their roles.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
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
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Create User
        </Button>
      </div>

      {/* Error banner */}
      {error && (
        <Alert variant="error">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span>{error}</span>
            <Button variant="secondary" size="sm" onClick={fetchUsers}>
              Retry
            </Button>
          </div>
        </Alert>
      )}

      {/* Users table */}
      <DataTable<User>
        data={users}
        columns={columns}
        loading={loading}
        emptyMessage="No users found"
        searchable
        searchPlaceholder="Search users…"
        pageSize={PAGE_SIZE}
        error={!!error && !loading}
        onRetry={fetchUsers}
      />

      {/* Create user modal */}
      <Modal
        isOpen={createOpen}
        onClose={handleCreateClose}
        title="Create User"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          {createError && (
            <Alert variant="error">{createError}</Alert>
          )}

          <FormField
            label="Username"
            name="username"
            value={createForm.username}
            onChange={handleCreateChange}
            required
            placeholder="Enter username"
            disabled={creating}
          />

          <FormField
            label="Password"
            name="password"
            type="password"
            value={createForm.password}
            onChange={handleCreateChange}
            required
            placeholder="Enter password"
            disabled={creating}
          />

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="field-role"
              className="text-sm font-medium text-foreground"
            >
              Role
              <span className="ml-1 text-error" aria-hidden="true">
                *
              </span>
            </label>
            <select
              id="field-role"
              name="role"
              value={createForm.role}
              onChange={handleCreateChange}
              disabled={creating}
              aria-required
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-foreground transition-shadow duration-200 focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-ring disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="viewer">Viewer</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCreateClose}
              disabled={creating}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              loading={creating}
              disabled={creating || !createForm.username.trim() || !createForm.password.trim()}
            >
              Create
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete confirm dialog */}
      <ConfirmDialog
        isOpen={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete User"
        message={`Are you sure you want to delete "${deleteTarget?.username ?? ''}"? This action cannot be undone.`}
        confirmLabel="Delete"
        confirmVariant="danger"
        loading={deleting}
      />
    </div>
  );
}
