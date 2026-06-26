import clsx from 'clsx';

type StatusBadgeVariant = 'admin' | 'viewer' | 'success' | 'warning' | 'error' | 'info';
type StatusBadgeSize = 'sm' | 'md';

interface StatusBadgeProps {
  variant: StatusBadgeVariant;
  size?: StatusBadgeSize;
  children: React.ReactNode;
  className?: string;
}

const variantMap: Record<StatusBadgeVariant, string> = {
  admin:
    'bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300',
  viewer:
    'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  success:
    'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
  warning:
    'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  error:
    'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
  info:
    'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300',
};

const sizeMap: Record<StatusBadgeSize, string> = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-3 py-1 text-sm',
};

export function StatusBadge({
  variant,
  size = 'md',
  children,
  className,
}: StatusBadgeProps) {
  return (
    <span
      role="status"
      className={clsx(
        'inline-flex items-center rounded-full font-medium whitespace-nowrap',
        variantMap[variant],
        sizeMap[size],
        className,
      )}
    >
      {children}
    </span>
  );
}
