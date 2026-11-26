import { useEffect, useRef, type RefObject } from 'react';

interface AudioVisualizerProps {
  analyserRef: RefObject<AnalyserNode | null>;
  isPlaying: boolean;
  barCount?: number;
}

export function AudioVisualizer({
  analyserRef,
  isPlaying,
  barCount = 16,
}: AudioVisualizerProps) {
  const barsRef = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    let rafId = 0;
    const dataArray = new Uint8Array(32);
    let phase = 0;

    const render = () => {
      const analyser = analyserRef.current;

      if (isPlaying && analyser) {
        analyser.getByteFrequencyData(dataArray);
        for (let i = 0; i < barCount; i++) {
          const el = barsRef.current[i];
          if (!el) continue;
          const bin = Math.min(dataArray.length - 1, Math.floor((i / barCount) * 20));
          const val = dataArray[bin] / 255;
          const heightPct = Math.max(14, Math.round(val * 100));
          el.style.height = `${heightPct}%`;
          el.style.opacity = String(0.45 + val * 0.55);
        }
      } else if (isPlaying) {
        // Graceful organic fallback animation if AnalyserNode isn't connected
        phase += 0.14;
        for (let i = 0; i < barCount; i++) {
          const el = barsRef.current[i];
          if (!el) continue;
          const wave = (Math.sin(phase + i * 0.65) + 1) * 0.38 + 0.2;
          el.style.height = `${Math.round(wave * 100)}%`;
          el.style.opacity = '0.8';
        }
      } else {
        for (let i = 0; i < barCount; i++) {
          const el = barsRef.current[i];
          if (!el) continue;
          el.style.height = '18%';
          el.style.opacity = '0.35';
        }
        return;
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [analyserRef, isPlaying, barCount]);

  return (
    <div
      className="flex items-end gap-[2.5px] h-6 px-1"
      aria-hidden="true"
      title={isPlaying ? 'Live audio spectrum' : 'Spectrum idle'}
    >
      {Array.from({ length: barCount }).map((_, idx) => (
        <span
          key={idx}
          ref={(el) => {
            barsRef.current[idx] = el;
          }}
          className="w-[3px] rounded-full transition-[height] duration-75"
          style={{
            height: '18%',
            background: 'var(--accent-gradient)',
          }}
        />
      ))}
    </div>
  );
}
