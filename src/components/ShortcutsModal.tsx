import { Modal } from './Modal';

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  { keys: ['Space'], description: 'Play or pause current track' },
  { keys: ['N'], description: 'Skip to next track' },
  { keys: ['P'], description: 'Go to previous track (or restart)' },
  { keys: ['←', '→'], description: 'Seek backward / forward 10 seconds' },
  { keys: ['M'], description: 'Mute or unmute audio' },
  { keys: ['?'], description: 'Toggle this shortcuts guide' },
];

export function ShortcutsModal({ isOpen, onClose }: ShortcutsModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Keyboard Shortcuts"
      description="Control playback quickly anywhere outside text inputs."
      maxWidthClass="sm:max-w-md"
    >
      <div className="divide-y divide-edge">
        {SHORTCUTS.map((item) => (
          <div
            key={item.description}
            className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0"
          >
            <span className="text-sm text-ink">{item.description}</span>
            <div className="flex items-center gap-1 shrink-0">
              {item.keys.map((k) => (
                <kbd
                  key={k}
                  className="px-2 py-1 text-xs font-mono font-semibold text-ink bg-surface-alt border border-edge rounded-[var(--radius-chip)]"
                >
                  {k}
                </kbd>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Modal>
  );
}
