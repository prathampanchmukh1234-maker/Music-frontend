import { useEffect, useState, type FormEvent } from 'react';
import { Button } from './Button';
import { Input } from './Input';
import { Modal } from './Modal';

export interface PlaylistFormModalProps {
  isOpen: boolean;
  mode: 'create' | 'rename';
  initialName?: string;
  excludePlaylistId?: string;
  validateName: (
    rawName: string,
    excludeId?: string,
  ) => { valid: boolean; trimmed: string; error?: string };
  onSubmit: (trimmedName: string) => void;
  onClose: () => void;
}

export function PlaylistFormModal({
  isOpen,
  mode,
  initialName = '',
  excludePlaylistId,
  validateName,
  onSubmit,
  onClose,
}: PlaylistFormModalProps) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (isOpen) {
      setName(initialName);
      setError(undefined);
    }
  }, [isOpen, initialName]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const result = validateName(name, excludePlaylistId);
    if (!result.valid) {
      setError(result.error);
      return;
    }
    onSubmit(result.trimmed);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'create' ? 'Create Playlist' : 'Rename Playlist'}
      description={
        mode === 'create'
          ? 'Give your playlist a unique name.'
          : 'Enter a new unique name for this playlist.'
      }
      maxWidthClass="sm:max-w-md"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          label="Playlist name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (error) setError(undefined);
          }}
          placeholder="e.g. Late Night Jazz"
          maxLength={60}
          error={error}
        />

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {mode === 'create' ? 'Create' : 'Save name'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
