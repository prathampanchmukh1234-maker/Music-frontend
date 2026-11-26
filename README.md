# Crate & Queue — Music Playlist Manager

A responsive, accessible Music Playlist Manager built with React, TypeScript, Vite, Tailwind CSS v4, Web Audio API, and Axios. It loads a curated 14-track catalog from `public/songs.json` with real synthesized audio files in `public/audio/`, persists user playlists in `localStorage`, features a live frequency spectrum visualizer, and includes five live-switchable UI design themes powered by a CSS design-token layer.

## Running Locally

```bash
npm install
npm run dev
```

The development server starts on `http://localhost:3000`.

To create a production build:

```bash
npm run build
```

To type-check without emitting build artifacts:

```bash
npm run lint
```

## Key Features & Architecture

- **`public/songs.json` & `public/audio/*.wav`**: Static catalog of 14 tracks across 6 genres (`Pop`, `Rock`, `Lo-fi`, `Jazz`, `Electronic`, `Hip-Hop`) paired with 14 playable, genre-tailored WAV loops (`audioUrl`), BPM, album metadata, and gradient artwork accents. Users can also import local `.mp3`/`.wav`/`.ogg` files directly via **Import audio** in the library header.
- **`src/hooks/usePlayer.ts`**: Real HTML5 `<audio>` playback engine wired with a Web Audio API `AnalyserNode` for live frequency spectrum visualization, volume & mute persistence, shuffle & repeat modes (`off`, `all`, `one`), interactive seeking, and smooth queue auto-advance.
- **`src/hooks/usePlaylists.ts`**: Manages playlists with `useReducer` (`CREATE`, `RENAME`, `DELETE`, `ADD_SONG`, `REMOVE_SONG`, `MOVE_SONG`, `REORDER_SONG`). Seeds two starter playlists on first visit, persists state in `localStorage`, validates trimmed unique names (case-insensitive), and supports both drag-and-drop and accessible arrow-button track reordering plus JSON export.
- **`src/hooks/useSongs.ts`**: Fetches `/songs.json` via Axios with an `AbortController`, displays a skeleton loading state, supports `?error=1` error simulation with retry recovery, and reads metadata for locally imported audio files.
- **`src/context/ThemeContext.tsx` & `src/index.css`**: CSS-variable design-token layer mapped into Tailwind v4 via `@theme inline` supporting 5 live-switchable themes (`Midnight Glass`, `Editorial Light`, `Neo-Brutalist`, `Swiss Minimal`, `Warm Analog`).
- **Keyboard Shortcuts**: `Space` (Play/Pause), `N` / `P` (Next/Previous), `←` / `→` (Seek ±10s), `M` (Mute), and `?` (Shortcuts guide).
