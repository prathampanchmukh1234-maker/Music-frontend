import { useState, type FormEvent } from 'react';
import { Check, ListPlus, Plus } from 'lucide-react';
import type { Playlist, Song } from '../types/music';
import { Button } from './Button';
import { EmptyState } from './EmptyState';
import { Input } from './Input';
import { Modal } from './Modal';

export interface PlaylistPickerModalProps {
  song: Song | null;
  playlists: Playlist[];
  validateName: (
    rawName: string,
  ) => { valid: boolean; trimmed: string; error?: string };
  onAddSong: (playlistId: string, songId: string) => void;
  onCreateAndAdd: (name: string, songId: string) => void;
  onClose: () => void;
}

export function PlaylistPickerModal({
  song,
  playlists,
  validateName,
  onAddSong,
  onCreateAndAdd,
  onClose,
}: PlaylistPickerModalProps) {
  const [showQuickCreate, setShowQuickCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [error, setError] = useState<string | undefined>(undefined);

  const handleClose = () => {
    setShowQuickCreate(false);
    setNewName('');
    setError(undefined);
    onClose();
  };

  const handleQuickCreate = (event: FormEvent) => {
    event.preventDefault();
    if (!song) return;
    const result = validateName(newName);
    if (!result.valid) {
      setError(result.error);
      return;
    }
    onCreateAndAdd(result.trimmed, song.id);
    setNewName('');
    setShowQuickCreate(false);
    setError(undefined);
  };

  return (
    <Modal
      isOpen={Boolean(song)}
      onClose={handleClose}
      title="Add to Playlist"
      description={song ? `${song.title} · ${song.artist}` : undefined}
      maxWidthClass="sm:max-w-md"
    >
      {song && (
        <div className="space-y-4">
          {playlists.length === 0 && !showQuickCreate ? (
            <EmptyState
              compact
              icon={<ListPlus className="w-5 h-5" />}
              title="No playlists yet"
              description="Create your first playlist to start collecting tracks."
              actionLabel="Create playlist"
              onAction={() => setShowQuickCreate(true)}
            />
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto pr-0.5">
              {playlists.map((playlist) => {
                const alreadyAdded = playlist.songIds.includes(song.id);
                return (
                  <div
                    key={playlist.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-[var(--radius-control)] border border-edge bg-surface-alt/60"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-ink truncate">
                        {playlist.name}
                      </p>
                      <p className="text-xs text-ink-muted font-mono tabular-nums">
                        {playlist.songIds.length}{' '}
                        {playlist.songIds.length === 1 ? 'song' : 'songs'}
                      </p>
                    </div>

                    <Button
                      variant={alreadyAdded ? 'secondary' : 'primary'}
                      size="sm"
                      disabled={alreadyAdded}
                      onClick={() => onAddSong(playlist.id, song.id)}
                      aria-label={
                        alreadyAdded
                          ? `Already added to ${playlist.name}`
                          : `Add to ${playlist.name}`
                      }
                    >
                      {alreadyAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Already added</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Add</span>
                        </>
                      )}
                    </Button>
                  </div>
                );
              })}
            </div>
          )}

          {showQuickCreate ? (
            <form
              onSubmit={handleQuickCreate}
              noValidate
              className="pt-3 border-t border-edge space-y-3"
            >
              <Input
                label="New playlist name"
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value);
                  if (error) setError(undefined);
                }}
                placeholder="e.g. Weekend Crate"
                maxLength={60}
                error={error}
              />
              <div className="flex items-center justify-end gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShowQuickCreate(false);
                    setError(undefined);
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  Create & Add
                </Button>
              </div>
            </form>
          ) : (
            playlists.length > 0 && (
              <div className="pt-2 border-t border-edge flex items-center justify-between gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowQuickCreate(true)}
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>New playlist</span>
                </Button>
                <Button variant="secondary" size="sm" onClick={handleClose}>
                  Done
                </Button>
              </div>
            )
          )}
        </div>
      )}
    </Modal>
  );
}
