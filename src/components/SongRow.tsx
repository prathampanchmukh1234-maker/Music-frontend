import {
  ArrowDown,
  ArrowUp,
  Check,
  GripVertical,
  Pause,
  Play,
  Plus,
  Trash2,
} from 'lucide-react';
import type { DragEvent } from 'react';
import type { Song } from '../types/music';
import { formatDuration } from '../utils/formatDuration';
import { Button } from './Button';
import { CoverArt } from './CoverArt';

export interface SongRowProps {
  song: Song;
  index?: number;
  isCurrent: boolean;
  isPlaying: boolean;
  mode: 'library' | 'playlist';
  playlistCount?: number;
  onPlay: () => void;
  onAddToPlaylist?: () => void;
  isFirst?: boolean;
  isLast?: boolean;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onRemove?: () => void;
  isDragOver?: boolean;
  onDragStart?: (e: DragEvent<HTMLDivElement>) => void;
  onDragOver?: (e: DragEvent<HTMLDivElement>) => void;
  onDrop?: (e: DragEvent<HTMLDivElement>) => void;
  onDragEnd?: () => void;
}

export function SongRow({
  song,
  index,
  isCurrent,
  isPlaying,
  mode,
  playlistCount = 0,
  onPlay,
  onAddToPlaylist,
  isFirst = false,
  isLast = false,
  onMoveUp,
  onMoveDown,
  onRemove,
  isDragOver = false,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: SongRowProps) {
  const activePlaying = isCurrent && isPlaying;
  const isDraggable = mode === 'playlist' && Boolean(onDragStart);

  return (
    <div
      draggable={isDraggable}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onDragEnd={onDragEnd}
      className={[
        'group flex items-center justify-between gap-2 sm:gap-4 px-3 sm:px-4 py-2.5 min-h-[64px]',
        'transition-colors duration-150',
        isDragOver ? 'ring-2 ring-inset ring-accent bg-surface-active/60' : '',
        isCurrent
          ? 'bg-surface-active shadow-[var(--active-row-shadow)]'
          : 'hover:bg-surface-alt/70',
      ].join(' ')}
    >
      {/* Left: Drag handle (playlist) + Track index + CoverArt + Play + Title & Metadata */}
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
        {isDraggable && (
          <span
            className="hidden sm:inline-flex items-center text-ink-muted/60 group-hover:text-ink-muted cursor-grab active:cursor-grabbing shrink-0"
            title="Drag to reorder"
            aria-hidden="true"
          >
            <GripVertical className="w-4 h-4" />
          </span>
        )}

        {typeof index === 'number' && (
          <span
            className={[
              'hidden sm:inline-block w-5 text-right font-mono tabular-nums text-xs shrink-0',
              isCurrent ? 'text-accent font-semibold' : 'text-ink-muted',
            ].join(' ')}
          >
            {String(index + 1).padStart(2, '0')}
          </span>
        )}

        <button
          type="button"
          onClick={onPlay}
          aria-label={
            activePlaying
              ? `Pause ${song.title} by ${song.artist}`
              : `Play ${song.title} by ${song.artist}`
          }
          className="relative group/art rounded-[var(--radius-control)] cursor-pointer shrink-0 focus-visible:outline-2"
        >
          <CoverArt
            song={song}
            size="sm"
            isActive={isCurrent}
            isPlaying={activePlaying}
          />
          <span
            className={[
              'absolute inset-0 rounded-[var(--radius-control)] flex items-center justify-center',
              'bg-black/55 text-white transition-opacity duration-150',
              activePlaying ? 'opacity-0 group-hover/art:opacity-100' : 'opacity-0 group-hover/art:opacity-100 group-hover:opacity-90',
            ].join(' ')}
            aria-hidden="true"
          >
            {activePlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4 translate-x-[1px]" />
            )}
          </span>
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onPlay}
              className={[
                'text-sm font-semibold truncate text-left cursor-pointer hover:underline',
                isCurrent ? 'text-accent' : 'text-ink',
              ].join(' ')}
            >
              {song.title}
            </button>
            {song.isLocalImport && (
              <span className="hidden sm:inline-flex px-1.5 py-0.5 text-[10px] font-mono font-semibold rounded bg-surface-alt border border-edge text-accent shrink-0">
                LOCAL
              </span>
            )}
          </div>
          <p className="text-xs text-ink-muted truncate mt-0.5">
            <span>{song.artist}</span>
            {song.album && (
              <>
                <span aria-hidden="true" className="mx-1.5 opacity-60">
                  ·
                </span>
                <span className="hidden md:inline">{song.album}</span>
              </>
            )}
            <span aria-hidden="true" className="mx-1.5 opacity-60">
              ·
            </span>
            <span>{song.genre}</span>
            {typeof song.bpm === 'number' && (
              <span className="hidden lg:inline text-ink-muted/75 font-mono text-[11px]">
                {' '}
                · {song.bpm} BPM
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Right: Playlist Badge + Duration + Row Actions */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {mode === 'library' && playlistCount > 0 && (
          <span
            className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-mono rounded-[var(--radius-chip)] bg-surface-alt border border-edge text-ink-muted"
            title={`In ${playlistCount} ${playlistCount === 1 ? 'playlist' : 'playlists'}`}
          >
            <Check className="w-3 h-3 text-accent" aria-hidden="true" />
            <span>{playlistCount}</span>
          </span>
        )}

        <span className="font-mono tabular-nums text-xs text-ink-muted mr-1 sm:mr-1.5">
          {formatDuration(song.duration)}
        </span>

        {mode === 'library' && onAddToPlaylist && (
          <Button
            variant="secondary"
            size="sm"
            iconOnly
            onClick={onAddToPlaylist}
            aria-label={`Add ${song.title} to a playlist`}
            title="Add to playlist"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
          </Button>
        )}

        {mode === 'playlist' && (
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              disabled={isFirst}
              onClick={onMoveUp}
              aria-label={`Move ${song.title} up`}
              title="Move up"
            >
              <ArrowUp className="w-4 h-4" aria-hidden="true" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              disabled={isLast}
              onClick={onMoveDown}
              aria-label={`Move ${song.title} down`}
              title="Move down"
            >
              <ArrowDown className="w-4 h-4" aria-hidden="true" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              onClick={onRemove}
              aria-label={`Remove ${song.title} from playlist`}
              title="Remove from playlist"
              className="hover:text-danger"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
