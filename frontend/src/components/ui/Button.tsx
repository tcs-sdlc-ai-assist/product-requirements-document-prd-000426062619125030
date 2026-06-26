import clsx from 'clsx';
import { LoadingSpinner } from './LoadingSpinner';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
}

const variantMap: Record<ButtonVariant, string> = {
  primary:
    'bg-gradient-to-br from-primary-600 to-secondary-500 text-white shadow-medium hover:shadow-hard hover:-translate-y-0.5 focus-visible:ring-ring',
  secondary:
    'bg-surface-raised/80 backdrop-blur border border-border text-foreground hover:bg-surface-raised focus-visible:ring-ring',
  ghost:
    'text-foreground hover:bg-surface-raised focus-visible:ring-ring',
  danger:
    'bg-error text-white shadow-medium hover:shadow-hard hover:-translate-y-0.5 focus-visible:ring-error',
};

const sizeMap: Record<ButtonSize, string> = {
  sm: 'px-4 py-1.5 text-sm gap-1.5',
  md: 'px-6 py-2.5 text-base gap-2',
  lg: 'px-8 py-3 text-lg gap-2.5',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  children,
  onClick,
  type = 'button',
  className,
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      className={clsx(
        'inline-flex items-center justify-center rounded-full font-semibold transition-all duration-200 ease-out',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        'disabled:opacity-50 disabled:pointer-events-none',
        variantMap[variant],
        sizeMap[size],
        className,
      )}
    >
      {loading && <LoadingSpinner size="sm" className="shrink-0" />}
      {children}
    </button>
  );
}
