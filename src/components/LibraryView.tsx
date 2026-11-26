import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  Play,
  Search,
  SearchX,
  Shuffle,
  Upload,
  X,
} from 'lucide-react';
import type { Playlist, Song, SortOption } from '../types/music';
import { formatTotal } from '../utils/formatTotal';
import { Button } from './Button';
import { EmptyState } from './EmptyState';
import { GenreChip } from './GenreChip';
import { SongRowSkeleton } from './Skeleton';
import { SongRow } from './SongRow';

export interface LibraryViewProps {
  songs: Song[];
  playlists: Playlist[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  currentSongId: string | null;
  isPlaying: boolean;
  isPlayingFromLibrary: boolean;
  onPlaySong: (songId: string) => void;
  onShufflePlay: () => void;
  onPickPlaylistForSong: (song: Song) => void;
  onImportAudioFiles: (files: FileList) => void;
}

export function LibraryView({
  songs,
  playlists,
  isLoading,
  error,
  onRetry,
  currentSongId,
  isPlaying,
  isPlayingFromLibrary,
  onPlaySong,
  onShufflePlay,
  onPickPlaylistForSong,
  onImportAudioFiles,
}: LibraryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string>('All');
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const genreCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const song of songs) {
      counts.set(song.genre, (counts.get(song.genre) ?? 0) + 1);
    }
    return counts;
  }, [songs]);

  const genres = useMemo(() => {
    return ['All', ...Array.from(genreCounts.keys()).sort()];
  }, [genreCounts]);

  const songPlaylistCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const pl of playlists) {
      for (const id of pl.songIds) {
        counts.set(id, (counts.get(id) ?? 0) + 1);
      }
    }
    return counts;
  }, [playlists]);

  const totalDurationSeconds = useMemo(() => {
    return songs.reduce((sum, s) => sum + s.duration, 0);
  }, [songs]);

  const filteredSongs = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    const list = songs.filter((song) => {
      const matchesGenre =
        selectedGenre === 'All' || song.genre === selectedGenre;
      if (!matchesGenre) return false;
      if (!normalizedQuery) return true;

      return (
        song.title.toLowerCase().includes(normalizedQuery) ||
        song.artist.toLowerCase().includes(normalizedQuery) ||
        (song.album?.toLowerCase().includes(normalizedQuery) ?? false)
      );
    });

    if (sortBy === 'default') return list;
    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'title':
          return a.title.localeCompare(b.title);
        case 'artist':
          return a.artist.localeCompare(b.artist);
        case 'duration-asc':
          return a.duration - b.duration;
        case 'duration-desc':
          return b.duration - a.duration;
        default:
          return 0;
      }
    });
  }, [songs, searchQuery, selectedGenre, sortBy]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 || selectedGenre !== 'All';

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedGenre('All');
  };

  return (
    <section aria-labelledby="library-heading" className="space-y-4 min-w-0">
      {/* Library Hero Header */}
      <div className="theme-surface p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-accent theme-kicker">
            Curated Catalog · Ready to Play
          </p>
          <h1
            id="library-heading"
            className="text-2xl sm:text-3xl font-bold text-ink font-display tracking-tight mt-0.5"
          >
            Song Library
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            {!isLoading && !error
              ? `${formatTotal(songs.length, totalDurationSeconds)} across ${genreCounts.size} genres`
              : 'Browse tracks, filter by genre, and build custom playlists.'}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          {!isLoading && !error && filteredSongs.length > 0 && (
            <>
              <Button
                variant="primary"
                size="sm"
                onClick={() => onPlaySong(filteredSongs[0].id)}
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Play all</span>
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={onShufflePlay}
                title="Shuffle play library"
              >
                <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Shuffle</span>
              </Button>
            </>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                onImportAudioFiles(e.target.files);
                e.target.value = '';
              }
            }}
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            title="Import local MP3/WAV audio file for testing"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Import audio</span>
          </Button>
        </div>
      </div>

      {/* Search, Sort & Genre Filters */}
      <div className="theme-surface p-3 sm:p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex items-center flex-1 min-w-0">
            <Search
              className="w-4 h-4 text-ink-muted absolute left-3.5 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, artist, or album..."
              aria-label="Search songs by title, artist, or album"
              className="w-full min-w-0 min-h-[44px] pl-10 pr-10 py-2 text-sm text-ink placeholder:text-ink-muted bg-surface-alt rounded-[var(--radius-control)] border-[length:var(--border-width)] border-edge focus:border-accent transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-1.5 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-[var(--radius-control)] text-ink-muted hover:text-ink cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="relative flex items-center shrink-0">
            <ArrowUpDown
              className="w-3.5 h-3.5 text-ink-muted absolute left-3 pointer-events-none"
              aria-hidden="true"
            />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort songs"
              className="w-full sm:w-auto min-h-[44px] pl-8 pr-7 py-2 text-xs font-medium text-ink bg-surface-alt rounded-[var(--radius-control)] border-[length:var(--border-width)] border-edge focus:border-accent cursor-pointer"
            >
              <option value="default">Sort: Featured</option>
              <option value="title">Title (A–Z)</option>
              <option value="artist">Artist (A–Z)</option>
              <option value="duration-asc">Duration (Shortest)</option>
              <option value="duration-desc">Duration (Longest)</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div
            className="flex items-center gap-2 flex-wrap"
            role="group"
            aria-label="Filter by genre"
          >
            {genres.map((genre) => (
              <GenreChip
                key={genre}
                label={genre}
                active={selectedGenre === genre}
                count={genre === 'All' ? songs.length : genreCounts.get(genre)}
                onClick={() => setSelectedGenre(genre)}
              />
            ))}
          </div>

          {!isLoading && !error && (
            <span className="text-xs font-mono tabular-nums text-ink-muted">
              {filteredSongs.length} of {songs.length}{' '}
              {songs.length === 1 ? 'track' : 'tracks'}
            </span>
          )}
        </div>
      </div>

      {/* Content States */}
      <div className="theme-surface overflow-hidden">
        {isLoading ? (
          <SongRowSkeleton count={7} />
        ) : error ? (
          <div className="p-6">
            <EmptyState
              icon={<AlertTriangle className="w-5 h-5 text-danger" />}
              title="Could not load songs"
              description={error}
              actionLabel="Retry"
              onAction={onRetry}
            />
          </div>
        ) : filteredSongs.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<SearchX className="w-5 h-5" />}
              title={
                searchQuery.trim()
                  ? `No songs match '${searchQuery.trim()}'`
                  : `No songs in ${selectedGenre}`
              }
              description={
                hasActiveFilters
                  ? 'Try adjusting your search term or clearing the genre filter.'
                  : 'The library catalog is currently empty.'
              }
              actionLabel={hasActiveFilters ? 'Clear filters' : undefined}
              onAction={hasActiveFilters ? clearFilters : undefined}
            />
          </div>
        ) : (
          <div className="divide-y divide-edge">
            {filteredSongs.map((song, idx) => (
              <SongRow
                key={song.id}
                song={song}
                index={idx}
                mode="library"
                playlistCount={songPlaylistCounts.get(song.id) ?? 0}
                isCurrent={currentSongId === song.id && isPlayingFromLibrary}
                isPlaying={isPlaying}
                onPlay={() => onPlaySong(song.id)}
                onAddToPlaylist={() => onPickPlaylistForSong(song)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
