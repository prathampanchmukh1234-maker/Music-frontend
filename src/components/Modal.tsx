import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  maxWidthClass?: string;
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  maxWidthClass = 'sm:max-w-md',
}: ModalProps) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  // Keep latest onClose in a ref so parent re-renders (e.g. player ticks) never re-run the focus trap effect
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus the first focusable element inside the modal (preferring text inputs)
    const frame = window.requestAnimationFrame(() => {
      const container = dialogRef.current;
      if (!container) return;
      const preferred = container.querySelector<HTMLElement>(
        'input:not([disabled]), textarea:not([disabled])',
      );
      if (preferred) {
        preferred.focus();
        return;
      }
      const focusables =
        container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
      if (focusables.length > 0) {
        focusables[0].focus();
      } else {
        container.focus();
      }
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key === 'Tab') {
        const container = dialogRef.current;
        if (!container) return;
        const focusables = Array.from(
          container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        );
        if (focusables.length === 0) {
          event.preventDefault();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        if (event.shiftKey) {
          if (active === first || !container.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else {
          if (active === last || !container.contains(active)) {
            event.preventDefault();
            first.focus();
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      if (previousFocusRef.current?.isConnected) {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      role="presentation"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs"
        onClick={() => onCloseRef.current()}
        aria-hidden="true"
      />

      {/* Dialog (Bottom sheet on mobile, centered modal on sm+) */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={[
          'relative z-10 w-full',
          maxWidthClass,
          'theme-surface-solid animate-modal-enter',
          'rounded-b-none sm:rounded-b-[var(--radius-card)]',
          'max-h-[88vh] flex flex-col overflow-hidden',
        ].join(' ')}
      >
        {/* Mobile bottom-sheet grab handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <span
            className="w-10 h-1 rounded-full bg-edge"
            aria-hidden="true"
          />
        </div>

        <div className="flex items-start justify-between gap-4 px-5 pt-3 sm:pt-5 pb-3 border-b border-edge">
          <div className="min-w-0">
            <h2
              id={titleId}
              className="text-lg font-bold text-ink font-display truncate"
            >
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="text-xs text-ink-muted mt-0.5">
                {description}
              </p>
            )}
          </div>

          <Button
            variant="ghost"
            size="sm"
            iconOnly
            onClick={() => onCloseRef.current()}
            aria-label="Close modal"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </Button>
        </div>

        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
