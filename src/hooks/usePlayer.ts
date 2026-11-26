import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  PlaybackSource,
  Playlist,
  RepeatMode,
  Song,
} from '../types/music';

const VOLUME_STORAGE_KEY = 'crate_queue_volume_v1';

interface PlayerState {
  currentSongId: string | null;
  source: PlaybackSource | null;
  isPlaying: boolean;
  elapsedSeconds: number;
}

function readStoredVolume(): number {
  try {
    const raw = window.localStorage.getItem(VOLUME_STORAGE_KEY);
    if (raw !== null) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 1) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage access errors
  }
  return 0.75;
}

export function usePlayer(songs: Song[], playlists: Playlist[]) {
  const [state, setState] = useState<PlayerState>({
    currentSongId: null,
    source: null,
    isPlaying: false,
    elapsedSeconds: 0,
  });

  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('all');
  const [volume, setVolumeState] = useState<number>(readStoredVolume);
  const [isMuted, setIsMuted] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loadedUrlRef = useRef<string | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceNodeConnectedRef = useRef(false);

  const songMap = useMemo(() => {
    return new Map(songs.map((song) => [song.id, song]));
  }, [songs]);

  // If the active playlist was deleted or emptied, normalize source to 'library'
  useEffect(() => {
    if (state.source?.type !== 'playlist') return;
    const targetId = state.source.playlistId;
    const pl = playlists.find((p) => p.id === targetId);
    if (!pl || pl.songIds.length === 0) {
      setState((prev) => ({ ...prev, source: { type: 'library' } }));
    }
  }, [playlists, state.source]);

  const queue = useMemo<Song[]>(() => {
    if (state.source?.type === 'playlist') {
      const targetPlaylistId = state.source.playlistId;
      const playlist = playlists.find((p) => p.id === targetPlaylistId);
      if (playlist && playlist.songIds.length > 0) {
        const resolved = playlist.songIds
          .map((id) => songMap.get(id))
          .filter((s): s is Song => Boolean(s));
        if (resolved.length > 0) return resolved;
      }
    }
    return songs;
  }, [state.source, playlists, songMap, songs]);

  const currentSong = useMemo<Song | null>(() => {
    if (!state.currentSongId) return null;
    return songMap.get(state.currentSongId) ?? null;
  }, [state.currentSongId, songMap]);

  const activeSourceLabel = useMemo<string>(() => {
    const source = state.source;
    if (!source || source.type === 'library') return 'Library';
    const pl = playlists.find((p) => p.id === source.playlistId);
    return pl ? pl.name : 'Library';
  }, [state.source, playlists]);

  // Initialize single shared HTMLAudioElement
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'auto';
    audio.loop = true;
    audio.crossOrigin = 'anonymous';
    audioRef.current = audio;

    return () => {
      audio.pause();
      audio.src = '';
      audioRef.current = null;
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        void audioContextRef.current.close();
      }
    };
  }, []);

  // Lazily connect Web Audio API AnalyserNode for live frequency spectrum visualization
  const ensureAudioAnalyser = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || sourceNodeConnectedRef.current) return;

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = audioContextRef.current ?? new AudioCtx();
      audioContextRef.current = ctx;

      if (ctx.state === 'suspended') {
        void ctx.resume();
      }

      const sourceNode = ctx.createMediaElementSource(audio);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.78;

      sourceNode.connect(analyser);
      analyser.connect(ctx.destination);

      analyserRef.current = analyser;
      sourceNodeConnectedRef.current = true;
    } catch {
      // Fallback gracefully if Web Audio API is unavailable
    }
  }, []);

  // Sync volume & mute to audio element and persist volume
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.volume = isMuted ? 0 : volume;
    }
    try {
      window.localStorage.setItem(VOLUME_STORAGE_KEY, String(volume));
    } catch {
      // Ignore storage errors
    }
  }, [volume, isMuted]);

  // Sync track source & play/pause state with real HTMLAudioElement
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!currentSong) {
      audio.pause();
      loadedUrlRef.current = null;
      return;
    }

    if (loadedUrlRef.current !== currentSong.audioUrl) {
      loadedUrlRef.current = currentSong.audioUrl;
      audio.src = currentSong.audioUrl;
      audio.currentTime = 0;
      setAudioError(null);
    }

    if (state.isPlaying) {
      ensureAudioAnalyser();
      if (audioContextRef.current?.state === 'suspended') {
        void audioContextRef.current.resume();
      }
      const playPromise = audio.play();
      if (playPromise) {
        playPromise.catch(() => {
          setAudioError('Click Play to enable audio playback in your browser.');
        });
      }
    } else {
      audio.pause();
    }
  }, [currentSong, state.isPlaying, ensureAudioAnalyser]);

  const playSong = useCallback((songId: string, source: PlaybackSource) => {
    setAudioError(null);
    setState((prev) => {
      const sameSong =
        prev.currentSongId === songId &&
        prev.source?.type === source.type &&
        (source.type === 'library' ||
          (prev.source?.type === 'playlist' &&
            prev.source.playlistId === source.playlistId));

      if (sameSong) {
        return { ...prev, isPlaying: !prev.isPlaying };
      }

      return {
        currentSongId: songId,
        source,
        isPlaying: true,
        elapsedSeconds: 0,
      };
    });
  }, []);

  const togglePlay = useCallback(
    (fallbackSource: PlaybackSource = { type: 'library' }) => {
      setAudioError(null);
      setState((prev) => {
        if (prev.currentSongId) {
          return { ...prev, isPlaying: !prev.isPlaying };
        }

        let resolvedSource = fallbackSource;
        let starterId: string | undefined;

        if (fallbackSource.type === 'playlist') {
          const pl = playlists.find((p) => p.id === fallbackSource.playlistId);
          starterId = pl?.songIds[0];
          if (!starterId) {
            resolvedSource = { type: 'library' };
          }
        }
        if (!starterId) {
          starterId = songs[0]?.id;
        }
        if (!starterId) return prev;

        return {
          currentSongId: starterId,
          source: resolvedSource,
          isPlaying: true,
          elapsedSeconds: 0,
        };
      });
    },
    [playlists, songs],
  );

  const shufflePlay = useCallback(
    (source: PlaybackSource = { type: 'library' }) => {
      const pool =
        source.type === 'playlist'
          ? (playlists
              .find((p) => p.id === source.playlistId)
              ?.songIds.map((id) => songMap.get(id))
              .filter((s): s is Song => Boolean(s)) ?? [])
          : songs;

      if (pool.length === 0) return;
      setIsShuffle(true);
      const randomSong = pool[Math.floor(Math.random() * pool.length)];
      setAudioError(null);
      setState({
        currentSongId: randomSong.id,
        source: pool === songs ? { type: 'library' } : source,
        isPlaying: true,
        elapsedSeconds: 0,
      });
    },
    [playlists, songMap, songs],
  );

  const stepTrack = useCallback(
    (delta: 1 | -1) => {
      setAudioError(null);
      setState((prev) => {
        if (queue.length === 0) return prev;
        const currentIndex = prev.currentSongId
          ? queue.findIndex((s) => s.id === prev.currentSongId)
          : -1;

        let nextIndex: number;
        if (isShuffle && queue.length > 1 && delta === 1) {
          let candidate = Math.floor(Math.random() * queue.length);
          if (candidate === currentIndex) {
            candidate = (candidate + 1) % queue.length;
          }
          nextIndex = candidate;
        } else {
          nextIndex =
            currentIndex === -1
              ? delta === 1
                ? 0
                : queue.length - 1
              : (currentIndex + delta + queue.length) % queue.length;
        }

        return {
          ...prev,
          currentSongId: queue[nextIndex].id,
          source: prev.source ?? { type: 'library' },
          isPlaying: true,
          elapsedSeconds: 0,
        };
      });
    },
    [queue, isShuffle],
  );

  const next = useCallback(() => stepTrack(1), [stepTrack]);

  const prev = useCallback(() => {
    // Standard player behavior: restart current track if > 3s elapsed
    if (state.elapsedSeconds > 3 && currentSong) {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
      }
      setState((p) => ({ ...p, elapsedSeconds: 0 }));
      return;
    }
    stepTrack(-1);
  }, [state.elapsedSeconds, currentSong, stepTrack]);

  const seek = useCallback(
    (seconds: number) => {
      if (!currentSong) return;
      const clamped = Math.max(0, Math.min(seconds, currentSong.duration));
      const audio = audioRef.current;
      if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
        audio.currentTime = clamped % audio.duration;
      }
      setState((prev) => ({ ...prev, elapsedSeconds: clamped }));
    },
    [currentSong],
  );

  const setVolume = useCallback((nextVolume: number) => {
    const clamped = Math.max(0, Math.min(1, nextVolume));
    setVolumeState(clamped);
    if (clamped > 0) {
      setIsMuted(false);
    }
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const toggleShuffle = useCallback(() => {
    setIsShuffle((prev) => !prev);
  }, []);

  const cycleRepeat = useCallback(() => {
    setRepeatMode((prev) =>
      prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off',
    );
  }, []);

  // Smooth playback ticker (250ms resolution) with repeat/shuffle/auto-advance
  useEffect(() => {
    if (!state.isPlaying || !currentSong) return;

    let lastTick = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const deltaSec = (now - lastTick) / 1000;
      lastTick = now;

      setState((prev) => {
        if (!prev.isPlaying || !currentSong) return prev;
        const nextElapsed = prev.elapsedSeconds + deltaSec;

        if (nextElapsed >= currentSong.duration) {
          if (repeatMode === 'one') {
            if (audioRef.current) {
              audioRef.current.currentTime = 0;
            }
            return { ...prev, elapsedSeconds: 0, isPlaying: true };
          }

          if (queue.length === 0) {
            return { ...prev, isPlaying: false, elapsedSeconds: 0 };
          }

          const currentIndex = queue.findIndex(
            (s) => s.id === prev.currentSongId,
          );

          if (
            repeatMode === 'off' &&
            !isShuffle &&
            currentIndex === queue.length - 1
          ) {
            return { ...prev, isPlaying: false, elapsedSeconds: 0 };
          }

          let nextIndex: number;
          if (isShuffle && queue.length > 1) {
            let candidate = Math.floor(Math.random() * queue.length);
            if (candidate === currentIndex) {
              candidate = (candidate + 1) % queue.length;
            }
            nextIndex = candidate;
          } else {
            nextIndex =
              currentIndex === -1 ? 0 : (currentIndex + 1) % queue.length;
          }

          return {
            ...prev,
            currentSongId: queue[nextIndex].id,
            elapsedSeconds: 0,
            isPlaying: true,
          };
        }

        return { ...prev, elapsedSeconds: nextElapsed };
      });
    }, 250);

    return () => window.clearInterval(timer);
  }, [state.isPlaying, currentSong, queue, repeatMode, isShuffle]);

  return {
    currentSong,
    currentSongId: state.currentSongId,
    playbackSource: state.source,
    activeSourceLabel,
    isPlaying: state.isPlaying,
    elapsedSeconds: state.elapsedSeconds,
    queueLength: queue.length,
    isShuffle,
    repeatMode,
    volume,
    isMuted,
    audioError,
    analyserRef,
    playSong,
    togglePlay,
    shufflePlay,
    next,
    prev,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    cycleRepeat,
  };
}
