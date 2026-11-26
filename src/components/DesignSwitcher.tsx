import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Palette } from 'lucide-react';
import { DESIGN_OPTIONS, useTheme } from '../context/ThemeContext';
import { Button } from './Button';

export function DesignSwitcher() {
  const { design, setDesign } = useTheme();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeOption =
    DESIGN_OPTIONS.find((option) => option.id === design) ?? DESIGN_OPTIONS[0];

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <Button
        variant="secondary"
        size="sm"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={`Design theme: ${activeOption.label}. Switch design`}
        className="shadow-[var(--shadow-button)] bg-surface-solid"
      >
        <Palette className="w-4 h-4 shrink-0 text-accent" aria-hidden="true" />
        <span className="text-xs font-semibold">Theme</span>
        <span
          className="hidden sm:inline text-xs text-ink-muted"
          aria-hidden="true"
        >
          · {activeOption.label}
        </span>
        <ChevronDown
          className={[
            'w-3.5 h-3.5 text-ink-muted transition-transform duration-150',
            open ? 'rotate-180' : '',
          ].join(' ')}
          aria-hidden="true"
        />
      </Button>

      {open && (
        <div
          role="listbox"
          aria-label="Choose UI design direction"
          className="absolute right-0 mt-2 w-72 theme-surface-solid p-2 animate-modal-enter z-50"
        >
          <p className="px-2.5 py-1.5 text-[11px] font-semibold text-ink-muted theme-kicker">
            UI Direction
          </p>
          <div className="space-y-1">
            {DESIGN_OPTIONS.map((option) => {
              const selected = option.id === design;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    setDesign(option.id);
                    setOpen(false);
                  }}
                  className={[
                    'w-full flex items-center justify-between gap-2.5 px-2.5 py-2 min-h-[44px] text-left',
                    'rounded-[var(--radius-control)] transition-colors duration-150 cursor-pointer',
                    selected
                      ? 'bg-surface-active text-ink'
                      : 'hover:bg-surface-alt text-ink',
                  ].join(' ')}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className="flex items-center -space-x-1 shrink-0"
                      aria-hidden="true"
                    >
                      {option.swatches.map((hex, i) => (
                        <span
                          key={i}
                          className="w-3.5 h-3.5 rounded-full border border-black/25"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">
                        {option.label}
                      </p>
                      <p className="text-[11px] text-ink-muted truncate">
                        {option.tagline}
                      </p>
                    </div>
                  </div>
                  {selected && (
                    <Check
                      className="w-4 h-4 text-accent shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
