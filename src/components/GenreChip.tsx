export interface GenreChipProps {
  label: string;
  active: boolean;
  onClick: () => void;
  count?: number;
}

export function GenreChip({ label, active, onClick, count }: GenreChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={[
        'inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[34px] px-3 py-1.5 text-xs font-medium',
        'whitespace-nowrap shrink-0 rounded-[var(--radius-chip)]',
        'border-[length:var(--border-width)] transition-[background-color,color,border-color,transform] duration-150',
        'theme-btn-press cursor-pointer select-none',
        active
          ? 'theme-btn-primary border-edge'
          : 'bg-surface-alt text-ink-muted border-edge hover:text-ink hover:bg-surface-active',
      ].join(' ')}
    >
      <span>{label}</span>
      {typeof count === 'number' && (
        <span className="font-mono tabular-nums opacity-75 text-[11px]">
          {count}
        </span>
      )}
    </button>
  );
}
