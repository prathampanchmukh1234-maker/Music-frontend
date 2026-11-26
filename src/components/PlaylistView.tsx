import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Download,
  ListMusic,
  Pencil,
  Play,
  Shuffle,
  Trash2,
} from 'lucide-react';
import type { Playlist, Song } from '../types/music';
import { formatTotal } from '../utils/formatTotal';
import { Button } from './Button';
import { CoverArt } from './CoverArt';
import { EmptyState } from './EmptyState';
import { SongRow } from './SongRow';

export interface PlaylistViewProps {
  playlist: Playlist;
  songMap: Map<string, Song>;
  currentSongId: string | null;
  isPlaying: boolean;
  isPlayingThisPlaylist: boolean;
  onPlaySong: (songId: string) => void;
  onShufflePlay: () => void;
  onMoveSong: (index: number, direction: 'up' | 'down') => void;
  onReorderSong: (fromIndex: number, toIndex: number) => void;
  onRemoveSong: (songId: string) => void;
  onRenamePlaylist: () => void;
  onDeletePlaylist: () => void;
  onExportPlaylist: () => void;
  onGoToLibrary: () => void;
  onBackMobile?: () => void;
}

export function PlaylistView({
  playlist,
  songMap,
  currentSongId,
  isPlaying,
  isPlayingThisPlaylist,
  onPlaySong,
  onShufflePlay,
  onMoveSong,
  onReorderSong,
  onRemoveSong,
  onRenamePlaylist,
  onDeletePlaylist,
  onExportPlaylist,
  onGoToLibrary,
  onBackMobile,
}: PlaylistViewProps) {
  const [dragFromIndex, setDragFromIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const playlistSongs = useMemo(() => {
    return playlist.songIds
      .map((id) => songMap.get(id))
      .filter((song): song is Song => Boolean(song));
  }, [playlist.songIds, songMap]);

  const totalSeconds = useMemo(() => {
    return playlistSongs.reduce((sum, song) => sum + song.duration, 0);
  }, [playlistSongs]);

  const totalsText = formatTotal(playlistSongs.length, totalSeconds);
  const mosaicSongs = playlistSongs.slice(0, 4);

  return (
    <section aria-labelledby="playlist-heading" className="space-y-4 min-w-0">
      {onBackMobile && (
        <div className="md:hidden">
          <Button variant="ghost" size="sm" onClick={onBackMobile}>
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>All playlists</span>
          </Button>
        </div>
      )}

      {/* Playlist Header Card with 2x2 Cover Mosaic */}
      <div className="theme-surface p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          {/* 2x2 Artwork Collage */}
          <div
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-[var(--radius-control)] border border-edge bg-surface-alt overflow-hidden shrink-0 grid grid-cols-2 grid-rows-2 gap-0.5 p-0.5"
            aria-hidden="true"
          >
            {mosaicSongs.length === 0 ? (
              <div className="col-span-2 row-span-2 flex items-center justify-center text-ink-muted">
                <ListMusic className="w-6 h-6" />
              </div>
            ) : mosaicSongs.length === 1 ? (
              <div className="col-span-2 row-span-2 flex items-center justify-center">
                <CoverArt song={mosaicSongs[0]} size="lg" />
              </div>
            ) : (
              Array.from({ length: 4 }).map((_, i) => {
                const s = mosaicSongs[i % mosaicSongs.length];
                const [from, to] = s.coverAccent ?? ['#7c3aed', '#06b6d4'];
                return (
                  <div
                    key={i}
                    className="w-full h-full rounded-[3px]"
                    style={{
                      background: `linear-gradient(135deg, ${from}, ${to})`,
                    }}
                  />
                );
              })
            )}
          </div>

          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-accent theme-kicker">
              Playlist
            </p>
            <h1
              id="playlist-heading"
              className="text-2xl sm:text-3xl font-bold text-ink font-display truncate mt-0.5"
            >
              {playlist.name}
            </h1>
            <p className="text-xs sm:text-sm font-mono tabular-nums text-ink-muted mt-1">
              {totalsText}
              {playlistSongs.length > 1 && (
                <span className="hidden sm:inline font-sans">
                  {' '}
                  · Drag rows or use arrows to reorder
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          {playlistSongs.length > 0 && (
            <>
              <Button
                variant="primary"
                size="sm"
                onClick={() => onPlaySong(playlistSongs[0].id)}
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>Play all</span>
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={onShufflePlay}
                title="Shuffle play playlist"
              >
                <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Shuffle</span>
              </Button>
            </>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={onExportPlaylist}
            title="Export playlist as JSON"
            aria-label={`Export ${playlist.name} as JSON`}
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Export</span>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={onRenamePlaylist}
            aria-label={`Rename ${playlist.name}`}
          >
            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Rename</span>
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={onDeletePlaylist}
            aria-label={`Delete ${playlist.name}`}
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Delete</span>
          </Button>
        </div>
      </div>

      {/* Playlist Tracklist or Empty State */}
      <div className="theme-surface overflow-hidden">
        {playlistSongs.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<ListMusic className="w-5 h-5" />}
              title="This playlist has no songs yet"
              description="Browse the song library and click the + button on any track to add it here."
              actionLabel="Add songs from the library"
              onAction={onGoToLibrary}
            />
          </div>
        ) : (
          <div className="divide-y divide-edge">
            {playlistSongs.map((song, idx) => (
              <SongRow
                key={song.id}
                song={song}
                index={idx}
                mode="playlist"
                isCurrent={currentSongId === song.id && isPlayingThisPlaylist}
                isPlaying={isPlaying}
                isFirst={idx === 0}
                isLast={idx === playlistSongs.length - 1}
                isDragOver={dragOverIndex === idx && dragFromIndex !== idx}
                onPlay={() => onPlaySong(song.id)}
                onMoveUp={() => onMoveSong(idx, 'up')}
                onMoveDown={() => onMoveSong(idx, 'down')}
                onRemove={() => onRemoveSong(song.id)}
                onDragStart={(e) => {
                  setDragFromIndex(idx);
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('text/plain', String(idx));
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  if (dragOverIndex !== idx) {
                    setDragOverIndex(idx);
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragFromIndex !== null && dragFromIndex !== idx) {
                    onReorderSong(dragFromIndex, idx);
                  }
                  setDragFromIndex(null);
                  setDragOverIndex(null);
                }}
                onDragEnd={() => {
                  setDragFromIndex(null);
                  setDragOverIndex(null);
                }}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
