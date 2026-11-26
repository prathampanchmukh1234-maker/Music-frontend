import { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import type { Song } from '../types/music';

interface UseSongsResult {
  songs: Song[];
  isLoading: boolean;
  error: string | null;
  retry: () => void;
  importLocalAudioFiles: (files: FileList | File[]) => Promise<Song[]>;
}

const ARTIFICIAL_DELAY_MS = 450;

const LOCAL_PALETTES: [string, string][] = [
  ['#ec4899', '#8b5cf6'],
  ['#06b6d4', '#3b82f6'],
  ['#f59e0b', '#ef4444'],
  ['#10b981', '#0d9488'],
];

function readAudioDuration(objectUrl: string): Promise<number> {
  return new Promise((resolve) => {
    const audio = new Audio();
    audio.preload = 'metadata';
    const done = (dur: number) => {
      audio.src = '';
      resolve(Number.isFinite(dur) && dur > 0 ? Math.round(dur) : 30);
    };
    audio.onloadedmetadata = () => done(audio.duration);
    audio.onerror = () => done(30);
    audio.src = objectUrl;
  });
}

export function useSongs(): UseSongsResult {
  const [catalogSongs, setCatalogSongs] = useState<Song[]>([]);
  const [importedSongs, setImportedSongs] = useState<Song[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState<number>(0);
  const skipUrlErrorRef = useRef<boolean>(false);
  const objectUrlsRef = useRef<string[]>([]);

  const fetchSongs = useCallback(async (signal: AbortSignal) => {
    setIsLoading(true);
    setError(null);

    try {
      await new Promise<void>((resolve, reject) => {
        const timer = window.setTimeout(resolve, ARTIFICIAL_DELAY_MS);
        signal.addEventListener(
          'abort',
          () => {
            window.clearTimeout(timer);
            reject(new DOMException('Aborted', 'AbortError'));
          },
          { once: true },
        );
      });

      const params = new URLSearchParams(window.location.search);
      if (params.get('error') === '1' && !skipUrlErrorRef.current) {
        throw new Error('Simulated catalog network error.');
      }

      const response = await axios.get<Song[]>('/songs.json', { signal });
      if (!Array.isArray(response.data)) {
        throw new Error('Invalid song catalog format received.');
      }

      setCatalogSongs(response.data);
    } catch (err) {
      if (
        axios.isCancel(err) ||
        (err instanceof DOMException && err.name === 'AbortError')
      ) {
        return;
      }
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'Unable to load the music library right now.';
      setError(message);
    } finally {
      if (!signal.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void fetchSongs(controller.signal);
    return () => controller.abort();
  }, [fetchSongs, attempt]);

  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      for (const url of urls) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  const retry = useCallback(() => {
    skipUrlErrorRef.current = true;
    setAttempt((prev) => prev + 1);
  }, []);

  const importLocalAudioFiles = useCallback(
    async (files: FileList | File[]): Promise<Song[]> => {
      const list = Array.from(files);
      const created: Song[] = [];

      for (let i = 0; i < list.length; i++) {
        const file = list[i];
        const url = URL.createObjectURL(file);
        objectUrlsRef.current.push(url);
        const duration = await readAudioDuration(url);

        const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
        const parts = baseName.split(' - ');
        const artist = parts.length > 1 ? parts[0].trim() : 'Local Upload';
        const title = parts.length > 1 ? parts.slice(1).join(' - ').trim() : baseName || 'Untitled Track';

        created.push({
          id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}-${i}`,
          title,
          artist,
          album: 'Imported Audio',
          genre: 'Custom',
          duration,
          audioUrl: url,
          coverAccent: LOCAL_PALETTES[i % LOCAL_PALETTES.length],
          isLocalImport: true,
        });
      }

      if (created.length > 0) {
        setImportedSongs((prev) => [...created, ...prev]);
      }

      return created;
    },
    [],
  );

  return {
    songs: [...importedSongs, ...catalogSongs],
    isLoading,
    error,
    retry,
    importLocalAudioFiles,
  };
}
