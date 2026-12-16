import { describe, expect, it } from 'vitest';
import { safeEntryName, safeToExtract, withinDecompressionLimits, type ArchiveEntry } from '../src/archives.js';

const limits = { maxEntries: 10, maxTotalBytes: 1_000_000, maxRatio: 100 };
const entries: readonly ArchiveEntry[] = [
  { name: 'a.txt', uncompressedBytes: 100 },
  { name: 'b.txt', uncompressedBytes: 200 },
];

/** A small archive can be a very large problem. */
describe('archive extraction', () => {
  it('accepts a bounded archive', () => {
    expect(withinDecompressionLimits(10, entries, limits)).toBe(true);
    expect(safeToExtract(entries)).toBe(true);
    expect(safeEntryName('/srv/uploads', 'docs/a.txt')).toBe(true);
  });

  it('refuses Zip Slip names', () => {
    expect(safeEntryName('/srv/uploads', '../../app/config.yml')).toBe(false);
    expect(safeEntryName('/srv/uploads', '/etc/passwd')).toBe(false);
    expect(safeEntryName('/srv/uploads', 'dir\\..\\secret')).toBe(false);
  });

  it('refuses link entries and decompression bombs', () => {
    expect(safeToExtract([{ name: 'x', uncompressedBytes: 1, kind: 'symlink' }])).toBe(false);
    const bomb: readonly ArchiveEntry[] = [{ name: 'huge', uncompressedBytes: 5_000_000 }];
    expect(withinDecompressionLimits(1000, bomb, limits)).toBe(false);
    expect(withinDecompressionLimits(1000, Array(20).fill(entries[0]), limits)).toBe(false);
  });
});
