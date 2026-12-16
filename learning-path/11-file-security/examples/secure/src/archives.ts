/**
 * Archive entries are filenames chosen by whoever built the archive.
 *
 * `../../app/config.yml` writes outside the destination — Zip Slip. Entries
 * can also be symlinks or hard links that later entries write through. And a
 * small compressed file can expand into gigabytes: a decompression bomb.
 * Validate every entry with containment, refuse link entries, and enforce
 * limits on count, total uncompressed size and expansion ratio.
 */

import path from 'node:path';

export interface ArchiveEntry {
  readonly name: string;
  readonly uncompressedBytes: number;
  readonly kind?: 'file' | 'symlink' | 'hardlink';
}

export interface ArchiveLimits {
  readonly maxEntries: number;
  readonly maxTotalBytes: number;
  readonly maxRatio: number;
}

export function withinDecompressionLimits(
  compressedBytes: number,
  entries: readonly ArchiveEntry[],
  limits: ArchiveLimits,
): boolean {
  if (entries.length > limits.maxEntries) return false;
  const total = entries.reduce((sum, entry) => sum + entry.uncompressedBytes, 0);
  if (total > limits.maxTotalBytes) return false;
  if (compressedBytes <= 0) return false;
  // A tiny archive expanding far beyond its size is the classic bomb shape.
  return total / compressedBytes <= limits.maxRatio;
}

export function safeEntryName(base: string, name: string): boolean {
  // Reuse the same resolved-path containment as ordinary uploads. Reject
  // absolute names, traversal and Windows traps. Real code must also reject
  // symbolic and hard link entries unless the application truly needs them.
  if (name.includes('..') || name.includes(':') || name.includes('\\')) return false;
  const segments = name.split('/');
  if (segments.some((segment) => segment === '' || segment === '.')) return false;
  try {
    return requireContained(base, segments.join('/'));
  } catch {
    return false;
  }
}

// Local helper keeps the import surface focused; same rule as paths.ts.
function requireContained(base: string, relative: string): boolean {
  const root = path.resolve(base);
  const target = path.resolve(root, relative);
  const rel = path.relative(root, target);
  return !(rel === '..' || rel.startsWith(`..${path.sep}`) || path.isAbsolute(rel));
}

export function safeToExtract(entries: readonly ArchiveEntry[]): boolean {
  // Links are refused even when their names look harmless.
  return entries.every((entry) => entry.kind === undefined || entry.kind === 'file');
}
