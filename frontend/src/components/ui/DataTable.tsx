import { useState, useMemo, useCallback, type ReactNode } from 'react';
import clsx from 'clsx';
import { SearchBar } from './SearchBar';
import { Pagination } from './Pagination';
import { Skeleton } from './Skeleton';
import { EmptyState } from './EmptyState';

interface Column<T> {
  key: keyof T & string;
  label: string;
  sortable?: boolean;
  render?: (value: T[keyof T], row: T) => ReactNode;
}

type SortDirection = 'ascending' | 'descending';

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  loading?: boolean;
  emptyMessage?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  pageSize?: number;
  onRowClick?: (row: T) => void;
  error?: boolean;
  onRetry?: () => void;
  className?: string;
}

const PAGE_SIZE_OPTIONS = [5, 10, 25, 50];

export function DataTable<T extends object>({
  data,
  columns,
  loading = false,
  emptyMessage = 'No data available',
  searchable = false,
  searchPlaceholder = 'Search…',
  pageSize: initialPageSize = 10,
  onRowClick,
  error = false,
  onRetry,
  className,
}: DataTableProps<T>) {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<(keyof T & string) | null>(null);
  const [sortDir, setSortDir] = useState<SortDirection>('ascending');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const handleSort = useCallback(
    (key: keyof T & string) => {
      if (sortKey === key) {
        setSortDir((prev) => (prev === 'ascending' ? 'descending' : 'ascending'));
      } else {
        setSortKey(key);
        setSortDir('ascending');
      }
      setCurrentPage(1);
    },
    [sortKey],
  );

  const filtered = useMemo(() => {
    if (!search.trim()) return data;
    const q = search.toLowerCase();
    return data.filter((row) =>
      columns.some((col) => {
        const val = row[col.key];
        return val != null && String(val).toLowerCase().includes(q);
      }),
    );
  }, [data, search, columns]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    const copy = [...filtered];
    copy.sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (aVal == null && bVal == null) return 0;
      if (aVal == null) return 1;
      if (bVal == null) return -1;
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDir === 'ascending' ? aVal - bVal : bVal - aVal;
      }
      const cmp = String(aVal).localeCompare(String(bVal));
      return sortDir === 'ascending' ? cmp : -cmp;
    });
    return copy;
  }, [filtered, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const endIdx = Math.min(startIdx + pageSize, sorted.length);
  const pageData = sorted.slice(startIdx, endIdx);

  const handleSearch = useCallback((value: string) => {
    setSearch(value);
    setCurrentPage(1);
  }, []);

  const handlePageSizeChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      setPageSize(Number(e.target.value));
      setCurrentPage(1);
    },
    [],
  );

  if (error) {
    return (
      <EmptyState
        title="Something went wrong"
        description="Failed to load data. Please try again."
        icon={
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-12 w-12 text-red-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        }
        action={onRetry ? { label: 'Retry', onClick: onRetry } : undefined}
      />
    );
  }

  return (
    <div className={clsx('space-y-4', className)}>
      {searchable && (
        <SearchBar
          value={search}
          onChange={handleSearch}
          placeholder={searchPlaceholder}
          className="max-w-sm"
        />
      )}

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-raised/60">
              {columns.map((col) => {
                const isSorted = sortKey === col.key;
                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={isSorted ? sortDir : undefined}
                    className={clsx(
                      'px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted',
                      col.sortable && 'cursor-pointer select-none hover:text-foreground transition-colors',
                    )}
                    onClick={col.sortable ? () => handleSort(col.key) : undefined}
                  >
                    <span className="inline-flex items-center gap-1">
                      {col.label}
                      {col.sortable && (
                        <span className="inline-flex flex-col leading-none" aria-hidden="true">
                          <svg
                            className={clsx(
                              'h-3 w-3 -mb-0.5',
                              isSorted && sortDir === 'ascending'
                                ? 'text-primary-500'
                                : 'text-muted/40',
                            )}
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path d="M10 6l-5 5h10l-5-5z" />
                          </svg>
                          <svg
                            className={clsx(
                              'h-3 w-3 -mt-0.5',
                              isSorted && sortDir === 'descending'
                                ? 'text-primary-500'
                                : 'text-muted/40',
                            )}
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path d="M10 14l5-5H5l5 5z" />
                          </svg>
                        </span>
                      )}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {loading
              ? Array.from({ length: pageSize }, (_, i) => (
                  <tr key={`skeleton-${i}`}>
                    {columns.map((col) => (
                      <td key={col.key} className="px-4 py-3">
                        <Skeleton height="1rem" className="w-3/4" />
                      </td>
                    ))}
                  </tr>
                ))
              : pageData.length === 0
                ? null
                : pageData.map((row, rowIdx) => (
                    <tr
                      key={rowIdx}
                      onClick={onRowClick ? () => onRowClick(row) : undefined}
                      className={clsx(
                        'transition-colors duration-150',
                        onRowClick && 'cursor-pointer hover:bg-surface-raised/50',
                      )}
                    >
                      {columns.map((col) => (
                        <td key={col.key} className="px-4 py-3 text-foreground">
                          {col.render
                            ? col.render(row[col.key], row)
                            : (row[col.key] != null ? String(row[col.key]) : '—')}
                        </td>
                      ))}
                    </tr>
                  ))}
          </tbody>
        </table>

        {!loading && pageData.length === 0 && (
          <EmptyState
            title={search.trim() ? 'No results found' : emptyMessage}
            description={
              search.trim()
                ? 'Try adjusting your search terms.'
                : 'There is nothing to display yet.'
            }
          />
        )}
      </div>

      {!loading && sorted.length > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted">
            Showing{' '}
            <span className="font-medium text-foreground">{startIdx + 1}</span>–
            <span className="font-medium text-foreground">{endIdx}</span> of{' '}
            <span className="font-medium text-foreground">{sorted.length}</span>
          </p>

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-sm text-muted">
              Rows
              <select
                value={pageSize}
                onChange={handlePageSizeChange}
                className="rounded-lg border border-border bg-surface px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {PAGE_SIZE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        </div>
      )}
    </div>
  );
}
