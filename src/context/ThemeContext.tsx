import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { DesignDirection } from '../types/music';

const STORAGE_KEY = 'crate_queue_design_v1';

export interface DesignOption {
  id: DesignDirection;
  label: string;
  tagline: string;
  swatches: [string, string, string];
}

export const DESIGN_OPTIONS: DesignOption[] = [
  {
    id: 'midnight',
    label: 'Midnight Glass',
    tagline: 'Deep navy glass & violet-cyan accents',
    swatches: ['#070b19', '#7c3aed', '#06b6d4'],
  },
  {
    id: 'editorial',
    label: 'Editorial Light',
    tagline: 'Archival paper, serif type & vermilion',
    swatches: ['#fbf8f3', '#141210', '#b83322'],
  },
  {
    id: 'brutalist',
    label: 'Neo-Brutalist',
    tagline: 'Chunky ink borders, offset shadows & pop',
    swatches: ['#ffeb85', '#ff85b3', '#7fffd4'],
  },
  {
    id: 'swiss',
    label: 'Swiss Minimal',
    tagline: 'Orthogonal grid, hairline rules & red',
    swatches: ['#ffffff', '#0a0a0a', '#e02401'],
  },
  {
    id: 'vinyl',
    label: 'Warm Analog',
    tagline: 'Cream paper, amber ink & spinning disc',
    swatches: ['#f5ecd9', '#241a13', '#b45309'],
  },
];

const VALID_DESIGNS = new Set<DesignDirection>(
  DESIGN_OPTIONS.map((option) => option.id),
);

function readStoredDesign(): DesignDirection {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw && VALID_DESIGNS.has(raw as DesignDirection)) {
      return raw as DesignDirection;
    }
  } catch {
    // Ignore storage errors (e.g., private browsing restrictions)
  }
  return 'midnight';
}

interface ThemeContextValue {
  design: DesignDirection;
  setDesign: (design: DesignDirection) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [design, setDesignState] = useState<DesignDirection>(readStoredDesign);

  useEffect(() => {
    document.documentElement.setAttribute('data-design', design);
    try {
      window.localStorage.setItem(STORAGE_KEY, design);
    } catch {
      // Ignore storage write failures
    }
  }, [design]);

  return (
    <ThemeContext.Provider value={{ design, setDesign: setDesignState }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
