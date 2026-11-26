/**
 * Formats playlist totals like "8 songs · 32 min" with proper pluralization
 * and sensible minute rounding.
 */
export function formatTotal(songCount: number, totalSeconds: number): string {
  const safeCount = Math.max(0, Math.floor(songCount));
  const safeSeconds = Math.max(0, totalSeconds);
  const songLabel = safeCount === 1 ? 'song' : 'songs';

  // Round to nearest minute, ensuring non-empty playlists with short tracks show at least 1 min
  const minutes =
    safeSeconds === 0 ? 0 : Math.max(1, Math.round(safeSeconds / 60));

  return `${safeCount} ${songLabel} · ${minutes} min`;
}
