import { ListMusic, Music, Plus } from 'lucide-react';
import type { Playlist, Song } from '../types/music';
import { Button } from './Button';
import { EmptyState } from './EmptyState';
import { PlaylistCard } from './PlaylistCard';

export interface PlaylistsSidebarProps {
  playlists: Playlist[];
  songMap: Map<string, Song>;
  activeView: 'library' | 'playlist';
  selectedPlaylistId: string | null;
  hideLibraryLink?: boolean;
  onSelectLibrary: () => void;
  onSelectPlaylist: (playlistId: string) => void;
  onCreatePlaylist: () => void;
  onRenamePlaylist: (playlist: Playlist) => void;
  onDeletePlaylist: (playlist: Playlist) => void;
}

export function PlaylistsSidebar({
  playlists,
  songMap,
  activeView,
  selectedPlaylistId,
  hideLibraryLink = false,
  onSelectLibrary,
  onSelectPlaylist,
  onCreatePlaylist,
  onRenamePlaylist,
  onDeletePlaylist,
}: PlaylistsSidebarProps) {
  return (
    <aside
      aria-label="Playlists and navigation"
      className="theme-surface p-3 sm:p-4 space-y-4 min-w-0"
    >
      {!hideLibraryLink && (
        <div className="space-y-1.5">
          <p className="px-1 text-[11px] font-semibold text-ink-muted theme-kicker">
            Browse
          </p>
          <button
            type="button"
            onClick={onSelectLibrary}
            aria-current={activeView === 'library' ? 'page' : undefined}
            className={[
              'w-full flex items-center gap-3 px-3 py-2.5 min-h-[44px] text-left',
              'rounded-[var(--radius-control)] border-[length:var(--border-width)] transition-colors duration-150 cursor-pointer',
              activeView === 'library'
                ? 'theme-btn-primary border-edge'
                : 'bg-surface-alt/50 text-ink border-edge hover:bg-surface-alt',
            ].join(' ')}
          >
            <Music className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="text-sm font-semibold truncate">Song Library</span>
          </button>
        </div>
      )}

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 px-1">
          <h2 className="text-xs font-semibold text-ink-muted theme-kicker">
            Playlists ({playlists.length})
          </h2>
          <Button
            variant="primary"
            size="sm"
            onClick={onCreatePlaylist}
            aria-label="Create playlist"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>New</span>
          </Button>
        </div>

        {playlists.length === 0 ? (
          <EmptyState
            compact
            icon={<ListMusic className="w-5 h-5" />}
            title="No playlists yet"
            description="Create a playlist to organize and reorder your favorite tracks."
            actionLabel="Create playlist"
            onAction={onCreatePlaylist}
          />
        ) : (
          <div className="space-y-2">
            {playlists.map((playlist) => {
              const totalSeconds = playlist.songIds.reduce((sum, id) => {
                const song = songMap.get(id);
                return sum + (song ? song.duration : 0);
              }, 0);

              return (
                <PlaylistCard
                  key={playlist.id}
                  playlist={playlist}
                  totalSeconds={totalSeconds}
                  isSelected={
                    activeView === 'playlist' &&
                    selectedPlaylistId === playlist.id
                  }
                  onSelect={() => onSelectPlaylist(playlist.id)}
                  onRename={() => onRenamePlaylist(playlist)}
                  onDelete={() => onDeletePlaylist(playlist)}
                />
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
