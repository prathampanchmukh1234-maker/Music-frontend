import { useState, type RefObject } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import type { RepeatMode, Song } from '../types/music';
import { formatDuration } from '../utils/formatDuration';
import { AudioVisualizer } from './AudioVisualizer';
import { Button } from './Button';
import { CoverArt } from './CoverArt';

export interface PlayerBarProps {
  currentSong: Song | null;
  isPlaying: boolean;
  elapsedSeconds: number;
  activeSourceLabel: string;
  hasSongs: boolean;
  isShuffle: boolean;
  repeatMode: RepeatMode;
  volume: number;
  isMuted: boolean;
  audioError: string | null;
  analyserRef: RefObject<AnalyserNode | null>;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSeek: (seconds: number) => void;
  onToggleShuffle: () => void;
  onCycleRepeat: () => void;
  onVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
}

function VinylOrCover({
  currentSong,
  isPlaying,
  isVinylTheme,
}: {
  currentSong: Song | null;
  isPlaying: boolean;
  isVinylTheme: boolean;
}) {
  if (isVinylTheme) {
    return (
      <div
        className={[
          'relative w-11 h-11 rounded-full shrink-0 border-2 border-[#241a13] shadow-sm',
          'bg-[radial-gradient(circle_at_center,#d97706_0%,#d97706_22%,#241a13_23%,#1a120d_55%,#2e2118_56%,#1a120d_82%,#241a13_100%)]',
          isPlaying ? 'animate-vinyl-spin' : 'animate-vinyl-paused',
        ].join(' ')}
        aria-hidden="true"
      >
        <span className="absolute inset-0 m-auto w-2 h-2 rounded-full bg-[#f5ecd9] border border-[#241a13]" />
      </div>
    );
  }

  if (currentSong) {
    return (
      <CoverArt
        song={currentSong}
        size="md"
        isActive
        isPlaying={isPlaying}
      />
    );
  }

  return (
    <div
      className="w-11 h-11 rounded-[var(--radius-control)] bg-surface-alt border border-edge flex items-center justify-center shrink-0 text-ink-muted"
      aria-hidden="true"
    >
      <span className="w-2.5 h-2.5 rounded-full bg-edge" />
    </div>
  );
}

export function PlayerBar({
  currentSong,
  isPlaying,
  elapsedSeconds,
  activeSourceLabel,
  hasSongs,
  isShuffle,
  repeatMode,
  volume,
  isMuted,
  audioError,
  analyserRef,
  onTogglePlay,
  onNext,
  onPrev,
  onSeek,
  onToggleShuffle,
  onCycleRepeat,
  onVolumeChange,
  onToggleMute,
}: PlayerBarProps) {
  const { design } = useTheme();
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const duration = currentSong?.duration ?? 0;
  const progressPct =
    duration > 0 ? Math.min(100, (elapsedSeconds / duration) * 100) : 0;

  const RepeatIcon = repeatMode === 'one' ? Repeat1 : Repeat;
  const repeatLabel =
    repeatMode === 'off'
      ? 'Repeat off'
      : repeatMode === 'all'
        ? 'Repeat all'
        : 'Repeat one';

  return (
    <footer
      aria-label="Audio player"
      className="fixed bottom-14 md:bottom-0 left-0 right-0 z-30 border-t-[length:var(--border-width)] border-edge bg-surface-solid/95 backdrop-blur-md"
    >
      {/* Accessible live announcement for screen readers */}
      <div className="sr-only" aria-live="polite">
        {currentSong
          ? `${isPlaying ? 'Playing' : 'Paused'}: ${currentSong.title} by ${currentSong.artist}`
          : 'Player idle. No song selected.'}
      </div>

      {/* Subtle audio notice if browser blocked autoplay */}
      {audioError && (
        <div className="px-4 py-1 text-center text-[11px] font-medium bg-surface-active text-ink border-b border-edge">
          {audioError}
        </div>
      )}

      {/* Expandable mobile details drawer */}
      {mobileExpanded && (
        <div className="md:hidden px-4 pt-3 pb-3 border-b border-edge bg-surface-solid space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <VinylOrCover
                currentSong={currentSong}
                isPlaying={Boolean(currentSong && isPlaying)}
                isVinylTheme={design === 'vinyl'}
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink truncate">
                  {currentSong ? currentSong.title : 'Ready to play'}
                </p>
                <p className="text-xs text-ink-muted truncate">
                  {currentSong
                    ? `${currentSong.artist} · ${activeSourceLabel}`
                    : 'Choose a track from your library or playlist'}
                </p>
              </div>
            </div>

            <AudioVisualizer
              analyserRef={analyserRef}
              isPlaying={Boolean(currentSong && isPlaying)}
              barCount={10}
            />
          </div>

          <div className="space-y-1.5">
            <input
              type="range"
              min={0}
              max={duration || 100}
              value={currentSong ? Math.floor(elapsedSeconds) : 0}
              disabled={!currentSong}
              onChange={(e) => onSeek(Number(e.target.value))}
              aria-label="Playback progress"
              className="w-full accent-[var(--accent)] cursor-pointer disabled:cursor-not-allowed"
            />
            <div className="flex items-center justify-between font-mono tabular-nums text-[11px] text-ink-muted">
              <span>{formatDuration(currentSong ? elapsedSeconds : 0)}</span>
              <span>{formatDuration(duration)}</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pb-1">
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              onClick={onToggleShuffle}
              aria-pressed={isShuffle}
              aria-label={isShuffle ? 'Disable shuffle' : 'Enable shuffle'}
              className={isShuffle ? 'text-accent' : ''}
            >
              <Shuffle className="w-4 h-4" aria-hidden="true" />
            </Button>

            <div className="flex items-center gap-3">
              <Button
                variant="secondary"
                size="md"
                iconOnly
                disabled={!currentSong}
                onClick={onPrev}
                aria-label="Previous track"
              >
                <SkipBack className="w-4 h-4" aria-hidden="true" />
              </Button>
              <Button
                variant="primary"
                size="lg"
                iconOnly
                disabled={!hasSongs && !currentSong}
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Play className="w-5 h-5 translate-x-[1px]" aria-hidden="true" />
                )}
              </Button>
              <Button
                variant="secondary"
                size="md"
                iconOnly
                disabled={!currentSong}
                onClick={onNext}
                aria-label="Next track"
              >
                <SkipForward className="w-4 h-4" aria-hidden="true" />
              </Button>
            </div>

            <Button
              variant="ghost"
              size="sm"
              iconOnly
              onClick={onCycleRepeat}
              aria-label={repeatLabel}
              className={repeatMode !== 'off' ? 'text-accent' : ''}
            >
              <RepeatIcon className="w-4 h-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              onClick={onToggleMute}
              aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              )}
            </Button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={isMuted ? 0 : volume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              aria-label="Volume"
              className="flex-1 accent-[var(--accent)] cursor-pointer"
            />
          </div>
        </div>
      )}

      {/* Main compact mobile row + full desktop/tablet bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 md:h-[82px] flex items-center justify-between gap-3 md:gap-5">
        {/* Left: Track info */}
        <div className="flex items-center gap-3 min-w-0 flex-1 md:flex-initial md:w-[28%]">
          <div className="hidden md:block">
            <VinylOrCover
              currentSong={currentSong}
              isPlaying={Boolean(currentSong && isPlaying)}
              isVinylTheme={design === 'vinyl'}
            />
          </div>

          <div className="min-w-0 flex-1">
            {currentSong ? (
              <>
                <div className="flex items-center gap-1.5 min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">
                    {currentSong.title}
                  </p>
                  {isPlaying && (
                    <span className="hidden lg:inline-block px-1.5 py-0.5 text-[10px] font-mono rounded bg-surface-active text-accent shrink-0">
                      LIVE
                    </span>
                  )}
                </div>
                <p className="text-xs text-ink-muted truncate">
                  {currentSong.artist} · {activeSourceLabel}
                </p>
              </>
            ) : (
              <>
                <p className="text-sm font-medium text-ink-muted truncate">
                  No track selected
                </p>
                <p className="hidden md:block text-xs text-ink-muted/80 truncate">
                  Click any track or press Space to play
                </p>
              </>
            )}
          </div>
        </div>

        {/* Center (Desktop & Tablet): Transport + Seek Bar */}
        <div className="hidden md:flex flex-col items-center gap-1.5 flex-1 max-w-lg min-w-0">
          <div className="flex items-center gap-1.5">
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              onClick={onToggleShuffle}
              aria-pressed={isShuffle}
              aria-label={isShuffle ? 'Disable shuffle' : 'Enable shuffle'}
              title={isShuffle ? 'Shuffle on' : 'Shuffle off'}
              className={isShuffle ? 'text-accent bg-surface-active/60' : ''}
            >
              <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
            </Button>

            <Button
              variant="ghost"
              size="sm"
              iconOnly
              disabled={!currentSong}
              onClick={onPrev}
              aria-label="Previous track"
              title="Previous (P)"
            >
              <SkipBack className="w-4 h-4" aria-hidden="true" />
            </Button>

            <Button
              variant="primary"
              size="sm"
              iconOnly
              disabled={!hasSongs && !currentSong}
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
            >
              {isPlaying ? (
                <Pause className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Play className="w-4 h-4 translate-x-[1px]" aria-hidden="true" />
              )}
            </Button>

            <Button
              variant="ghost"
              size="sm"
              iconOnly
              disabled={!currentSong}
              onClick={onNext}
              aria-label="Next track"
              title="Next (N)"
            >
              <SkipForward className="w-4 h-4" aria-hidden="true" />
            </Button>

            <Button
              variant="ghost"
              size="sm"
              iconOnly
              onClick={onCycleRepeat}
              aria-label={repeatLabel}
              title={repeatLabel}
              className={
                repeatMode !== 'off' ? 'text-accent bg-surface-active/60' : ''
              }
            >
              <RepeatIcon className="w-3.5 h-3.5" aria-hidden="true" />
            </Button>
          </div>

          <div className="flex items-center gap-2.5 w-full">
            <span className="font-mono tabular-nums text-[11px] text-ink-muted w-10 text-right shrink-0">
              {formatDuration(currentSong ? elapsedSeconds : 0)}
            </span>

            <div className="relative flex-1 h-2 flex items-center group">
              <div className="w-full h-1.5 rounded-full bg-surface-alt overflow-hidden border border-edge/50">
                <div
                  className="h-full transition-[width] duration-150"
                  style={{
                    width: `${progressPct}%`,
                    background: 'var(--accent-gradient)',
                  }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={duration || 100}
                value={currentSong ? Math.floor(elapsedSeconds) : 0}
                disabled={!currentSong}
                onChange={(e) => onSeek(Number(e.target.value))}
                aria-label="Playback progress"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
              />
            </div>

            <span className="font-mono tabular-nums text-[11px] text-ink-muted w-10 shrink-0">
              {formatDuration(duration)}
            </span>
          </div>
        </div>

        {/* Right (Desktop & Tablet): Live Audio Visualizer + Volume */}
        <div className="hidden md:flex items-center justify-end gap-3 w-[28%] min-w-0">
          <div className="hidden lg:block">
            <AudioVisualizer
              analyserRef={analyserRef}
              isPlaying={Boolean(currentSong && isPlaying)}
              barCount={14}
            />
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              onClick={onToggleMute}
              aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
              title={isMuted ? 'Unmute (M)' : 'Mute (M)'}
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-4 h-4 text-ink-muted" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              )}
            </Button>
            <div className="relative w-20 h-2 flex items-center">
              <div className="w-full h-1.5 rounded-full bg-surface-alt overflow-hidden border border-edge/50">
                <div
                  className="h-full"
                  style={{
                    width: `${Math.round((isMuted ? 0 : volume) * 100)}%`,
                    background: 'var(--accent-gradient)',
                  }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={isMuted ? 0 : volume}
                onChange={(e) => onVolumeChange(Number(e.target.value))}
                aria-label="Volume"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Mobile Compact Controls: Play/Pause + Expand */}
        <div className="flex md:hidden items-center gap-1 shrink-0">
          <Button
            variant="primary"
            size="sm"
            iconOnly
            disabled={!hasSongs && !currentSong}
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Play className="w-4 h-4 translate-x-[1px]" aria-hidden="true" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            onClick={() => setMobileExpanded((prev) => !prev)}
            aria-expanded={mobileExpanded}
            aria-label={
              mobileExpanded ? 'Collapse player controls' : 'Expand player controls'
            }
          >
            {mobileExpanded ? (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            )}
          </Button>
        </div>
      </div>

      {/* Subtle hairline mobile progress indicator when collapsed */}
      {!mobileExpanded && currentSong && (
        <div
          className="md:hidden h-0.5 w-full bg-surface-alt"
          aria-hidden="true"
        >
          <div
            className="h-full transition-[width] duration-150"
            style={{
              width: `${progressPct}%`,
              background: 'var(--accent-gradient)',
            }}
          />
        </div>
      )}
    </footer>
  );
}
