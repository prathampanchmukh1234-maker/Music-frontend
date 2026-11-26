import { useCallback, useEffect, useReducer } from 'react';
import type { Playlist } from '../types/music';

const STORAGE_KEY = 'crate_queue_playlists_v1';

const STARTER_PLAYLISTS: Playlist[] = [
  {
    id: 'pl-starter-focus',
    name: 'Late Night Crate',
    songIds: ['song-03', 'song-04', 'song-09', 'song-10'],
    createdAt: 1700000001000,
  },
  {
    id: 'pl-starter-drive',
    name: 'Neon Drive',
    songIds: ['song-01', 'song-05', 'song-11', 'song-14'],
    createdAt: 1700000002000,
  },
];

type PlaylistAction =
  | { type: 'CREATE'; id: string; name: string }
  | { type: 'RENAME'; playlistId: string; name: string }
  | { type: 'DELETE'; playlistId: string }
  | { type: 'ADD_SONG'; playlistId: string; songId: string }
  | { type: 'REMOVE_SONG'; playlistId: string; songId: string }
  | {
      type: 'MOVE_SONG';
      playlistId: string;
      index: number;
      direction: 'up' | 'down';
    }
  | {
      type: 'REORDER_SONG';
      playlistId: string;
      fromIndex: number;
      toIndex: number;
    };

/**
 * Safely hydrates playlists from localStorage.
 * Seeds starter playlists only on first visit (when key is absent),
 * preserving empty arrays if the user intentionally deleted all playlists.
 */
function loadPlaylistsFromStorage(): Playlist[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return STARTER_PLAYLISTS;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter((item): item is Playlist => {
      if (!item || typeof item !== 'object') return false;
      const candidate = item as Partial<Playlist>;
      return (
        typeof candidate.id === 'string' &&
        typeof candidate.name === 'string' &&
        Array.isArray(candidate.songIds) &&
        candidate.songIds.every((id) => typeof id === 'string') &&
        typeof candidate.createdAt === 'number'
      );
    });
  } catch {
    return [];
  }
}

function playlistReducer(state: Playlist[], action: PlaylistAction): Playlist[] {
  switch (action.type) {
    case 'CREATE': {
      const trimmed = action.name.trim();
      if (!trimmed) return state;
      const duplicate = state.some(
        (p) => p.name.toLowerCase() === trimmed.toLowerCase(),
      );
      if (duplicate) return state;

      return [
        ...state,
        {
          id: action.id,
          name: trimmed,
          songIds: [],
          createdAt: Date.now(),
        },
      ];
    }

    case 'RENAME': {
      const trimmed = action.name.trim();
      if (!trimmed) return state;
      const duplicate = state.some(
        (p) =>
          p.id !== action.playlistId &&
          p.name.toLowerCase() === trimmed.toLowerCase(),
      );
      if (duplicate) return state;

      return state.map((playlist) =>
        playlist.id === action.playlistId
          ? { ...playlist, name: trimmed }
          : playlist,
      );
    }

    case 'DELETE': {
      return state.filter((playlist) => playlist.id !== action.playlistId);
    }

    case 'ADD_SONG': {
      return state.map((playlist) => {
        if (playlist.id !== action.playlistId) return playlist;
        if (playlist.songIds.includes(action.songId)) {
          return playlist;
        }
        return {
          ...playlist,
          songIds: [...playlist.songIds, action.songId],
        };
      });
    }

    case 'REMOVE_SONG': {
      return state.map((playlist) => {
        if (playlist.id !== action.playlistId) return playlist;
        return {
          ...playlist,
          songIds: playlist.songIds.filter((id) => id !== action.songId),
        };
      });
    }

    case 'MOVE_SONG': {
      const targetIndex =
        action.direction === 'up' ? action.index - 1 : action.index + 1;
      return playlistReducer(state, {
        type: 'REORDER_SONG',
        playlistId: action.playlistId,
        fromIndex: action.index,
        toIndex: targetIndex,
      });
    }

    case 'REORDER_SONG': {
      return state.map((playlist) => {
        if (playlist.id !== action.playlistId) return playlist;
        const { fromIndex, toIndex } = action;
        if (
          fromIndex === toIndex ||
          fromIndex < 0 ||
          fromIndex >= playlist.songIds.length ||
          toIndex < 0 ||
          toIndex >= playlist.songIds.length
        ) {
          return playlist;
        }

        const nextSongIds = [...playlist.songIds];
        const [moved] = nextSongIds.splice(fromIndex, 1);
        nextSongIds.splice(toIndex, 0, moved);

        return {
          ...playlist,
          songIds: nextSongIds,
        };
      });
    }

    default:
      return state;
  }
}

export function usePlaylists() {
  const [playlists, dispatch] = useReducer(
    playlistReducer,
    undefined,
    loadPlaylistsFromStorage,
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(playlists));
    } catch {
      // Ignore storage quota or security errors
    }
  }, [playlists]);

  const validatePlaylistName = useCallback(
    (
      rawName: string,
      excludePlaylistId?: string,
    ): { valid: boolean; trimmed: string; error?: string } => {
      const trimmed = rawName.trim();
      if (!trimmed) {
        return { valid: false, trimmed, error: 'Playlist name is required.' };
      }

      const exists = playlists.some(
        (playlist) =>
          playlist.id !== excludePlaylistId &&
          playlist.name.toLowerCase() === trimmed.toLowerCase(),
      );

      if (exists) {
        return {
          valid: false,
          trimmed,
          error: 'A playlist with this name already exists.',
        };
      }

      return { valid: true, trimmed };
    },
    [playlists],
  );

  const createPlaylist = useCallback((name: string): string => {
    const id = `pl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    dispatch({ type: 'CREATE', id, name });
    return id;
  }, []);

  const renamePlaylist = useCallback((playlistId: string, name: string) => {
    dispatch({ type: 'RENAME', playlistId, name });
  }, []);

  const deletePlaylist = useCallback((playlistId: string) => {
    dispatch({ type: 'DELETE', playlistId });
  }, []);

  const addSongToPlaylist = useCallback((playlistId: string, songId: string) => {
    dispatch({ type: 'ADD_SONG', playlistId, songId });
  }, []);

  const removeSongFromPlaylist = useCallback(
    (playlistId: string, songId: string) => {
      dispatch({ type: 'REMOVE_SONG', playlistId, songId });
    },
    [],
  );

  const moveSongInPlaylist = useCallback(
    (playlistId: string, index: number, direction: 'up' | 'down') => {
      dispatch({ type: 'MOVE_SONG', playlistId, index, direction });
    },
    [],
  );

  const reorderSongInPlaylist = useCallback(
    (playlistId: string, fromIndex: number, toIndex: number) => {
      dispatch({ type: 'REORDER_SONG', playlistId, fromIndex, toIndex });
    },
    [],
  );

  return {
    playlists,
    validatePlaylistName,
    createPlaylist,
    renamePlaylist,
    deletePlaylist,
    addSongToPlaylist,
    removeSongFromPlaylist,
    moveSongInPlaylist,
    reorderSongInPlaylist,
  };
}
