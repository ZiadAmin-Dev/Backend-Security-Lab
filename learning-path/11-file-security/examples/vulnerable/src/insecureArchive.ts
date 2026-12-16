/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * Extract every entry name as-is, follow symlinks and set no limits. A tiny
 * archive can expand into gigabytes. Nothing is actually written to disk.
 */

export interface LooseEntry {
  name: string;
  uncompressedBytes: number;
  kind?: 'file' | 'symlink' | 'hardlink';
}

export function extractAll(_base: string, entries: readonly LooseEntry[]): string[] {
  // `../../app/config.yml` writes outside the destination; links can redirect
  // later entries. No count, size or ratio check stands in the way.
  return entries.map((entry) => entry.name);
}

export function withinLimits(_compressedBytes: number, _entries: readonly LooseEntry[]): boolean {
  return true;
}
