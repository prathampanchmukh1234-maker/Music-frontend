import type { ReactNode } from 'react';
import { Button } from './Button';

export interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  compact?: boolean;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  compact = false,
}: EmptyStateProps) {
  return (
    <div
      className={[
        'flex flex-col items-center justify-center text-center border border-dashed border-edge rounded-[var(--radius-card)]',
        compact ? 'px-4 py-7 gap-3' : 'px-6 py-12 gap-4',
      ].join(' ')}
    >
      <div
        className={[
          'flex items-center justify-center rounded-[var(--radius-control)] bg-surface-alt text-ink-muted border border-edge',
          compact ? 'w-10 h-10' : 'w-12 h-12',
        ].join(' ')}
        aria-hidden="true"
      >
        {icon}
      </div>

      <div className="max-w-sm space-y-1">
        <h3
          className={[
            'font-bold text-ink font-display',
            compact ? 'text-sm' : 'text-base',
          ].join(' ')}
        >
          {title}
        </h3>
        <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
          {description}
        </p>
      </div>

      {actionLabel && onAction && (
        <Button variant="primary" size={compact ? 'sm' : 'md'} onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
