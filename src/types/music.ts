export interface Song {
  id: string;
  title: string;
  artist: string;
  album?: string;
  genre: string;
  duration: number; // in seconds
  bpm?: number;
  audioUrl: string;
  coverAccent?: [string, string];
  isLocalImport?: boolean;
}

export interface Playlist {
  id: string;
  name: string;
  songIds: string[];
  createdAt: number;
}

export type DesignDirection =
  | 'midnight'
  | 'editorial'
  | 'brutalist'
  | 'swiss'
  | 'vinyl';

export type MobileTab = 'library' | 'playlists';

export type PlaybackSource =
  | { type: 'library' }
  | { type: 'playlist'; playlistId: string };

export type RepeatMode = 'off' | 'all' | 'one';

export type SortOption = 'default' | 'title' | 'artist' | 'duration-asc' | 'duration-desc';
