import { describe, expect, it } from 'vitest';
import { extractAll, withinLimits, type LooseEntry } from '../src/insecureArchive.js';

/** Entry names are trusted and no limit stands in the way. */
describe('vulnerable archive extraction (demonstration only)', () => {
  it('writes outside the destination', () => {
    const entries: readonly LooseEntry[] = [{ name: '../../app/config.yml', uncompressedBytes: 10 }];
    expect(extractAll('/srv/uploads', entries)).toEqual(['../../app/config.yml']);
  });

  it('accepts a bomb and link entries', () => {
    const bomb: readonly LooseEntry[] = [{ name: 'huge', uncompressedBytes: 5_000_000, kind: 'symlink' }];
    expect(withinLimits(1000, bomb)).toBe(true);
    expect(extractAll('/srv/uploads', bomb)).toHaveLength(1);
  });
});
