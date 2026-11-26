import { useCallback, useEffect, useMemo, useState } from 'react';
import { Disc3, Keyboard, ListMusic, Music } from 'lucide-react';
import { Button } from './components/Button';
import { ConfirmDialog } from './components/ConfirmDialog';
import { DesignSwitcher } from './components/DesignSwitcher';
import { LibraryView } from './components/LibraryView';
import { PlayerBar } from './components/PlayerBar';
import { PlaylistFormModal } from './components/PlaylistFormModal';
import { PlaylistPickerModal } from './components/PlaylistPickerModal';
import { PlaylistsSidebar } from './components/PlaylistsSidebar';
import { PlaylistView } from './components/PlaylistView';
import { ShortcutsModal } from './components/ShortcutsModal';
import { ToastContainer, type ToastItem } from './components/Toast';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { usePlayer } from './hooks/usePlayer';
import { usePlaylists } from './hooks/usePlaylists';
import { useSongs } from './hooks/useSongs';
import type { MobileTab, Playlist, Song } from './types/music';

function PlaylistManagerShell() {
  const { design } = useTheme();
  const { songs, isLoading, error, retry, importLocalAudioFiles } = useSongs();
  const {
    playlists,
    validatePlaylistName,
    createPlaylist,
    renamePlaylist,
    deletePlaylist,
    addSongToPlaylist,
    removeSongFromPlaylist,
    moveSongInPlaylist,
    reorderSongInPlaylist,
  } = usePlaylists();

  const player = usePlayer(songs, playlists);

  const [activeView, setActiveView] = useState<'library' | 'playlist'>('library');
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(
    null,
  );
  const [mobileTab, setMobileTab] = useState<MobileTab>('library');
  const [mobilePlaylistDetailOpen, setMobilePlaylistDetailOpen] =
    useState(false);

  // Modal states
  const [formModal, setFormModal] = useState<
    | { open: false }
    | { open: true; mode: 'create' }
    | { open: true; mode: 'rename'; playlist: Playlist }
  >({ open: false });

  const [playlistToDelete, setPlaylistToDelete] = useState<Playlist | null>(
    null,
  );
  const [songForPicker, setSongForPicker] = useState<Song | null>(null);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback(
    (message: string, tone: 'success' | 'info' = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    [],
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const songMap = useMemo(() => {
    return new Map(songs.map((song) => [song.id, song]));
  }, [songs]);

  const selectedPlaylist = useMemo(() => {
    if (!selectedPlaylistId) return null;
    return playlists.find((p) => p.id === selectedPlaylistId) ?? null;
  }, [playlists, selectedPlaylistId]);

  const anyModalOpen =
    formModal.open ||
    Boolean(playlistToDelete) ||
    Boolean(songForPicker) ||
    shortcutsOpen;

  // Global keyboard shortcuts for playback control
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (anyModalOpen) return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target?.isContentEditable
      ) {
        return;
      }

      if (event.key === '?' || (event.key === '/' && event.shiftKey)) {
        event.preventDefault();
        setShortcutsOpen((prev) => !prev);
        return;
      }

      if (event.code === 'Space') {
        if (tag === 'BUTTON' || tag === 'A') return;
        event.preventDefault();
        player.togglePlay(
          activeView === 'playlist' && selectedPlaylist
            ? { type: 'playlist', playlistId: selectedPlaylist.id }
            : { type: 'library' },
        );
      } else if (event.key === 'n' || event.key === 'N') {
        if (player.currentSong) {
          event.preventDefault();
          player.next();
        }
      } else if (event.key === 'p' || event.key === 'P') {
        if (player.currentSong) {
          event.preventDefault();
          player.prev();
        }
      } else if (event.key === 'm' || event.key === 'M') {
        event.preventDefault();
        player.toggleMute();
      } else if (event.key === 'ArrowRight' && player.currentSong) {
        event.preventDefault();
        player.seek(player.elapsedSeconds + 10);
      } else if (event.key === 'ArrowLeft' && player.currentSong) {
        event.preventDefault();
        player.seek(player.elapsedSeconds - 10);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [anyModalOpen, activeView, selectedPlaylist, player]);

  const handleSelectLibrary = () => {
    setActiveView('library');
    setMobileTab('library');
    setMobilePlaylistDetailOpen(false);
  };

  const handleSelectPlaylist = (playlistId: string) => {
    setSelectedPlaylistId(playlistId);
    setActiveView('playlist');
    setMobileTab('playlists');
    setMobilePlaylistDetailOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (!playlistToDelete) return;
    const deletedId = playlistToDelete.id;
    const deletedName = playlistToDelete.name;
    deletePlaylist(deletedId);
    pushToast(`Deleted playlist "${deletedName}"`, 'info');

    if (selectedPlaylistId === deletedId) {
      setSelectedPlaylistId(null);
      setActiveView('library');
      setMobilePlaylistDetailOpen(false);
    }
    setPlaylistToDelete(null);
  };

  const handleCreateAndAdd = (name: string, songId: string) => {
    const newId = createPlaylist(name);
    addSongToPlaylist(newId, songId);
    const song = songMap.get(songId);
    pushToast(
      song
        ? `Created "${name}" and added "${song.title}"`
        : `Created playlist "${name}"`,
    );
  };

  const handleAddSongToPlaylist = (playlistId: string, songId: string) => {
    addSongToPlaylist(playlistId, songId);
    const pl = playlists.find((p) => p.id === playlistId);
    const song = songMap.get(songId);
    if (pl && song) {
      pushToast(`Added "${song.title}" to "${pl.name}"`);
    }
  };

  const handleImportAudio = async (files: FileList) => {
    const imported = await importLocalAudioFiles(files);
    if (imported.length > 0) {
      pushToast(
        imported.length === 1
          ? `Imported "${imported[0].title}" — ready to play`
          : `Imported ${imported.length} audio tracks`,
      );
      player.playSong(imported[0].id, { type: 'library' });
    }
  };

  const handleExportPlaylist = (playlist: Playlist) => {
    const tracks = playlist.songIds
      .map((id) => songMap.get(id))
      .filter((s): s is Song => Boolean(s))
      .map((s) => ({
        id: s.id,
        title: s.title,
        artist: s.artist,
        genre: s.genre,
        duration: s.duration,
      }));

    const blob = new Blob(
      [JSON.stringify({ name: playlist.name, tracks }, null, 2)],
      { type: 'application/json' },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${playlist.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'playlist'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast(`Exported "${playlist.name}" as JSON`);
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden">
      {/* Subtle analog grain overlay exclusively in Warm Analog / Vinyl theme */}
      {design === 'vinyl' && (
        <div
          className="fixed inset-0 pointer-events-none vinyl-grain z-0"
          aria-hidden="true"
        />
      )}

      {/* Clean Sticky Brand Header */}
      <header className="sticky top-0 z-30 border-b-[length:var(--border-width)] border-edge bg-surface/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="w-8 h-8 rounded-[var(--radius-control)] theme-btn-primary flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <Disc3
                className={[
                  'w-4 h-4',
                  player.isPlaying ? 'animate-vinyl-spin' : '',
                ].join(' ')}
              />
            </span>
            <div className="min-w-0">
              <span className="text-base sm:text-lg font-bold text-ink font-display whitespace-nowrap truncate block leading-tight">
                Crate &amp; Queue
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              onClick={() => setShortcutsOpen(true)}
              aria-label="Keyboard shortcuts"
              title="Keyboard shortcuts (?)"
              className="hidden sm:inline-flex"
            >
              <Keyboard className="w-4 h-4" aria-hidden="true" />
            </Button>
            <DesignSwitcher />
          </div>
        </div>
      </header>

      {/* Main Responsive Workspace */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 pt-5 pb-36 md:pb-28">
        {/* Tablet & Desktop: 2-Column Sidebar + Main Content */}
        <div className="hidden md:grid md:grid-cols-[264px_minmax(0,1fr)] lg:grid-cols-[304px_minmax(0,1fr)] gap-6 items-start">
          <div className="sticky top-21">
            <PlaylistsSidebar
              playlists={playlists}
              songMap={songMap}
              activeView={activeView}
              selectedPlaylistId={selectedPlaylist?.id ?? null}
              onSelectLibrary={handleSelectLibrary}
              onSelectPlaylist={handleSelectPlaylist}
              onCreatePlaylist={() => setFormModal({ open: true, mode: 'create' })}
              onRenamePlaylist={(playlist) =>
                setFormModal({ open: true, mode: 'rename', playlist })
              }
              onDeletePlaylist={(playlist) => setPlaylistToDelete(playlist)}
            />
          </div>

          <div className="min-w-0">
            {activeView === 'playlist' && selectedPlaylist ? (
              <PlaylistView
                playlist={selectedPlaylist}
                songMap={songMap}
                currentSongId={player.currentSongId}
                isPlaying={player.isPlaying}
                isPlayingThisPlaylist={
                  player.playbackSource?.type === 'playlist' &&
                  player.playbackSource.playlistId === selectedPlaylist.id
                }
                onPlaySong={(songId) =>
                  player.playSong(songId, {
                    type: 'playlist',
                    playlistId: selectedPlaylist.id,
                  })
                }
                onShufflePlay={() =>
                  player.shufflePlay({
                    type: 'playlist',
                    playlistId: selectedPlaylist.id,
                  })
                }
                onMoveSong={(index, direction) =>
                  moveSongInPlaylist(selectedPlaylist.id, index, direction)
                }
                onReorderSong={(fromIndex, toIndex) =>
                  reorderSongInPlaylist(selectedPlaylist.id, fromIndex, toIndex)
                }
                onRemoveSong={(songId) => {
                  removeSongFromPlaylist(selectedPlaylist.id, songId);
                  const s = songMap.get(songId);
                  if (s) pushToast(`Removed "${s.title}"`, 'info');
                }}
                onRenamePlaylist={() =>
                  setFormModal({
                    open: true,
                    mode: 'rename',
                    playlist: selectedPlaylist,
                  })
                }
                onDeletePlaylist={() => setPlaylistToDelete(selectedPlaylist)}
                onExportPlaylist={() => handleExportPlaylist(selectedPlaylist)}
                onGoToLibrary={handleSelectLibrary}
              />
            ) : (
              <LibraryView
                songs={songs}
                playlists={playlists}
                isLoading={isLoading}
                error={error}
                onRetry={retry}
                currentSongId={player.currentSongId}
                isPlaying={player.isPlaying}
                isPlayingFromLibrary={
                  player.playbackSource?.type !== 'playlist'
                }
                onPlaySong={(songId) =>
                  player.playSong(songId, { type: 'library' })
                }
                onShufflePlay={() => player.shufflePlay({ type: 'library' })}
                onPickPlaylistForSong={(song) => setSongForPicker(song)}
                onImportAudioFiles={handleImportAudio}
              />
            )}
          </div>
        </div>

        {/* Mobile (< 768px): Single Column Tabbed Workspace */}
        <div className="md:hidden min-w-0">
          {mobileTab === 'library' ? (
            <LibraryView
              songs={songs}
              playlists={playlists}
              isLoading={isLoading}
              error={error}
              onRetry={retry}
              currentSongId={player.currentSongId}
              isPlaying={player.isPlaying}
              isPlayingFromLibrary={player.playbackSource?.type !== 'playlist'}
              onPlaySong={(songId) =>
                player.playSong(songId, { type: 'library' })
              }
              onShufflePlay={() => player.shufflePlay({ type: 'library' })}
              onPickPlaylistForSong={(song) => setSongForPicker(song)}
              onImportAudioFiles={handleImportAudio}
            />
          ) : mobilePlaylistDetailOpen && selectedPlaylist ? (
            <PlaylistView
              playlist={selectedPlaylist}
              songMap={songMap}
              currentSongId={player.currentSongId}
              isPlaying={player.isPlaying}
              isPlayingThisPlaylist={
                player.playbackSource?.type === 'playlist' &&
                player.playbackSource.playlistId === selectedPlaylist.id
              }
              onPlaySong={(songId) =>
                player.playSong(songId, {
                  type: 'playlist',
                  playlistId: selectedPlaylist.id,
                })
              }
              onShufflePlay={() =>
                player.shufflePlay({
                  type: 'playlist',
                  playlistId: selectedPlaylist.id,
                })
              }
              onMoveSong={(index, direction) =>
                moveSongInPlaylist(selectedPlaylist.id, index, direction)
              }
              onReorderSong={(fromIndex, toIndex) =>
                reorderSongInPlaylist(selectedPlaylist.id, fromIndex, toIndex)
              }
              onRemoveSong={(songId) => {
                removeSongFromPlaylist(selectedPlaylist.id, songId);
                const s = songMap.get(songId);
                if (s) pushToast(`Removed "${s.title}"`, 'info');
              }}
              onRenamePlaylist={() =>
                setFormModal({
                  open: true,
                  mode: 'rename',
                  playlist: selectedPlaylist,
                })
              }
              onDeletePlaylist={() => setPlaylistToDelete(selectedPlaylist)}
              onExportPlaylist={() => handleExportPlaylist(selectedPlaylist)}
              onGoToLibrary={handleSelectLibrary}
              onBackMobile={() => setMobilePlaylistDetailOpen(false)}
            />
          ) : (
            <PlaylistsSidebar
              hideLibraryLink
              playlists={playlists}
              songMap={songMap}
              activeView="playlist"
              selectedPlaylistId={selectedPlaylist?.id ?? null}
              onSelectLibrary={handleSelectLibrary}
              onSelectPlaylist={handleSelectPlaylist}
              onCreatePlaylist={() => setFormModal({ open: true, mode: 'create' })}
              onRenamePlaylist={(playlist) =>
                setFormModal({ open: true, mode: 'rename', playlist })
              }
              onDeletePlaylist={(playlist) => setPlaylistToDelete(playlist)}
            />
          )}
        </div>
      </main>

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Fixed Bottom Player Bar */}
      <PlayerBar
        currentSong={player.currentSong}
        isPlaying={player.isPlaying}
        elapsedSeconds={player.elapsedSeconds}
        activeSourceLabel={player.activeSourceLabel}
        hasSongs={songs.length > 0}
        isShuffle={player.isShuffle}
        repeatMode={player.repeatMode}
        volume={player.volume}
        isMuted={player.isMuted}
        audioError={player.audioError}
        analyserRef={player.analyserRef}
        onTogglePlay={() =>
          player.togglePlay(
            activeView === 'playlist' && selectedPlaylist
              ? { type: 'playlist', playlistId: selectedPlaylist.id }
              : { type: 'library' },
          )
        }
        onNext={player.next}
        onPrev={player.prev}
        onSeek={player.seek}
        onToggleShuffle={player.toggleShuffle}
        onCycleRepeat={player.cycleRepeat}
        onVolumeChange={player.setVolume}
        onToggleMute={player.toggleMute}
      />

      {/* Mobile Bottom Tab Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-14 bg-surface-solid border-t-[length:var(--border-width)] border-edge grid grid-cols-2"
      >
        <button
          type="button"
          onClick={() => {
            setMobileTab('library');
            setActiveView('library');
          }}
          aria-current={mobileTab === 'library' ? 'page' : undefined}
          className={[
            'flex flex-col items-center justify-center gap-0.5 min-h-[44px] text-xs font-semibold cursor-pointer transition-colors',
            mobileTab === 'library' ? 'text-accent' : 'text-ink-muted',
          ].join(' ')}
        >
          <Music className="w-4 h-4" aria-hidden="true" />
          <span>Library</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setMobileTab('playlists');
            if (selectedPlaylist) {
              setActiveView('playlist');
            }
          }}
          aria-current={mobileTab === 'playlists' ? 'page' : undefined}
          className={[
            'flex flex-col items-center justify-center gap-0.5 min-h-[44px] text-xs font-semibold cursor-pointer transition-colors',
            mobileTab === 'playlists' ? 'text-accent' : 'text-ink-muted',
          ].join(' ')}
        >
          <ListMusic className="w-4 h-4" aria-hidden="true" />
          <span>Playlists ({playlists.length})</span>
        </button>
      </nav>

      {/* Create / Rename Playlist Modal */}
      <PlaylistFormModal
        isOpen={formModal.open}
        mode={formModal.open ? formModal.mode : 'create'}
        initialName={
          formModal.open && formModal.mode === 'rename'
            ? formModal.playlist.name
            : ''
        }
        excludePlaylistId={
          formModal.open && formModal.mode === 'rename'
            ? formModal.playlist.id
            : undefined
        }
        validateName={validatePlaylistName}
        onSubmit={(trimmedName) => {
          if (!formModal.open) return;
          if (formModal.mode === 'create') {
            const newId = createPlaylist(trimmedName);
            setSelectedPlaylistId(newId);
            setActiveView('playlist');
            if (mobileTab === 'playlists') {
              setMobilePlaylistDetailOpen(true);
            }
            pushToast(`Created playlist "${trimmedName}"`);
          } else {
            renamePlaylist(formModal.playlist.id, trimmedName);
            pushToast(`Renamed playlist to "${trimmedName}"`);
          }
        }}
        onClose={() => setFormModal({ open: false })}
      />

      {/* Delete Playlist Confirmation Modal */}
      <ConfirmDialog
        isOpen={Boolean(playlistToDelete)}
        onClose={() => setPlaylistToDelete(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Playlist"
        message={
          playlistToDelete
            ? `Are you sure you want to delete "${playlistToDelete.name}"? Your songs will remain in the library.`
            : ''
        }
        confirmLabel="Delete playlist"
        cancelLabel="Keep playlist"
      />

      {/* Add-to-Playlist Picker Modal */}
      <PlaylistPickerModal
        song={songForPicker}
        playlists={playlists}
        validateName={validatePlaylistName}
        onAddSong={handleAddSongToPlaylist}
        onCreateAndAdd={handleCreateAndAdd}
        onClose={() => setSongForPicker(null)}
      />

      {/* Keyboard Shortcuts Reference Modal */}
      <ShortcutsModal
        isOpen={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <PlaylistManagerShell />
    </ThemeProvider>
  );
}
