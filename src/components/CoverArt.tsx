import { Disc3 } from 'lucide-react';
import type { Song } from '../types/music';

interface CoverArtProps {
  song: Song;
  size?: 'sm' | 'md' | 'lg';
  isActive?: boolean;
  isPlaying?: boolean;
}

const SIZE_CLASSES = {
  sm: 'w-10 h-10',
  md: 'w-11 h-11',
  lg: 'w-14 h-14',
};

export function CoverArt({
  song,
  size = 'sm',
  isActive = false,
  isPlaying = false,
}: CoverArtProps) {
  const [from, to] = song.coverAccent ?? ['#7c3aed', '#06b6d4'];
  const initials = song.title
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div
      className={[
        SIZE_CLASSES[size],
        'relative rounded-[var(--radius-control)] overflow-hidden shrink-0',
        'border border-white/15 flex items-center justify-center select-none shadow-sm',
      ].join(' ')}
      style={{
        background: `linear-gradient(135deg, ${from} 0%, ${to} 100%)`,
      }}
      aria-hidden="true"
    >
      {/* Subtle diagonal sheen */}
      <div
        className="absolute inset-0 opacity-25"
        style={{
          background:
            'radial-gradient(circle at 25% 20%, rgba(255,255,255,0.65), transparent 55%)',
        }}
      />

      {isActive && isPlaying ? (
        <div className="relative flex items-end gap-[2px] h-4" aria-hidden="true">
          <span className="eq-bar w-[3px] bg-white rounded-full" style={{ animationDelay: '0ms' }} />
          <span className="eq-bar w-[3px] bg-white rounded-full" style={{ animationDelay: '180ms' }} />
          <span className="eq-bar w-[3px] bg-white rounded-full" style={{ animationDelay: '90ms' }} />
        </div>
      ) : isActive ? (
        <Disc3 className="relative w-4 h-4 text-white drop-shadow-xs" />
      ) : (
        <span className="relative text-[11px] font-bold tracking-wider text-white drop-shadow-xs font-mono">
          {initials}
        </span>
      )}
    </div>
  );
}
