import clsx from 'clsx';

interface SkeletonProps {
  width?: string;
  height?: string;
  className?: string;
}

export function Skeleton({ width, height, className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={clsx(
        'animate-pulse rounded-lg bg-neutral-200 dark:bg-neutral-700',
        className,
      )}
      style={{ width, height }}
    />
  );
}
