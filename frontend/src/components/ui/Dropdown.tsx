import { useState, useRef, useEffect, useCallback } from 'react';
import clsx from 'clsx';

interface DropdownItem {
  label: string;
  onClick: () => void;
  icon?: React.ReactNode;
  danger?: boolean;
}

interface DropdownProps {
  trigger: React.ReactNode;
  items: DropdownItem[];
  className?: string;
}

export function Dropdown({ trigger, items, className }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const toggle = useCallback(() => {
    setOpen((prev) => !prev);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        close();
      }
    }

    function handleEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        close();
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open, close]);

  return (
    <div ref={containerRef} className={clsx('relative inline-block', className)}>
      <button type="button" onClick={toggle} aria-haspopup="true" aria-expanded={open}>
        {trigger}
      </button>

      {open && (
        <div
          role="menu"
          className={clsx(
            'absolute right-0 z-50 mt-2 min-w-[180px] origin-top-right',
            'rounded-xl border border-border bg-surface shadow-hard backdrop-blur',
            'animate-in fade-in slide-in-from-top-1 duration-150',
          )}
        >
          <div className="py-1">
            {items.map((item, idx) => (
              <button
                key={idx}
                type="button"
                role="menuitem"
                onClick={() => {
                  item.onClick();
                  close();
                }}
                className={clsx(
                  'flex w-full items-center gap-2 px-4 py-2 text-sm transition-colors duration-150',
                  'focus-visible:outline-none focus-visible:bg-surface-raised',
                  item.danger
                    ? 'text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20'
                    : 'text-foreground hover:bg-surface-raised',
                )}
              >
                {item.icon && (
                  <span className="shrink-0 h-4 w-4" aria-hidden="true">
                    {item.icon}
                  </span>
                )}
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
