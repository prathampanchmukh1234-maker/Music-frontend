import { ListMusic, Pencil, Trash2 } from 'lucide-react';
import type { Playlist } from '../types/music';
import { formatTotal } from '../utils/formatTotal';
import { Button } from './Button';

export interface PlaylistCardProps {
  playlist: Playlist;
  totalSeconds: number;
  isSelected: boolean;
  onSelect: () => void;
  onRename: () => void;
  onDelete: () => void;
}

export function PlaylistCard({
  playlist,
  totalSeconds,
  isSelected,
  onSelect,
  onRename,
  onDelete,
}: PlaylistCardProps) {
  const summary = formatTotal(playlist.songIds.length, totalSeconds);

  return (
    <div
      className={[
        'group flex items-center justify-between gap-2 p-2.5 sm:p-3',
        'rounded-[var(--radius-control)] border-[length:var(--border-width)] transition-colors duration-150',
        isSelected
          ? 'bg-surface-active border-accent shadow-[var(--active-row-shadow)]'
          : 'bg-surface-alt/50 border-edge hover:bg-surface-alt',
      ].join(' ')}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-current={isSelected ? 'page' : undefined}
        className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer min-h-[44px]"
      >
        <div
          className={[
            'w-9 h-9 rounded-[var(--radius-control)] flex items-center justify-center shrink-0 border border-edge',
            isSelected
              ? 'theme-btn-primary'
              : 'bg-surface text-ink-muted',
          ].join(' ')}
          aria-hidden="true"
        >
          <ListMusic className="w-4 h-4" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-ink truncate">
            {playlist.name}
          </p>
          <p className="text-xs text-ink-muted font-mono tabular-nums truncate mt-0.5">
            {summary}
          </p>
        </div>
      </button>

      <div className="flex items-center gap-0.5 shrink-0">
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          onClick={onRename}
          aria-label={`Rename playlist ${playlist.name}`}
          title="Rename playlist"
        >
          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          onClick={onDelete}
          aria-label={`Delete playlist ${playlist.name}`}
          title="Delete playlist"
          className="hover:text-danger"
        >
          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
