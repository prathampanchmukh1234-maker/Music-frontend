import { CheckCircle2, Info, X } from 'lucide-react';

export interface ToastItem {
  id: string;
  message: string;
  tone?: 'success' | 'info';
}

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-32 md:bottom-24 right-3 sm:right-6 z-40 flex flex-col gap-2 max-w-sm pointer-events-none"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className="pointer-events-auto theme-surface-solid px-3.5 py-2.5 flex items-center gap-2.5 shadow-lg animate-modal-enter"
        >
          {toast.tone === 'info' ? (
            <Info className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2
              className="w-4 h-4 text-accent shrink-0"
              aria-hidden="true"
            />
          )}
          <p className="text-xs font-medium text-ink flex-1 leading-snug">
            {toast.message}
          </p>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
            className="text-ink-muted hover:text-ink p-1 rounded cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
