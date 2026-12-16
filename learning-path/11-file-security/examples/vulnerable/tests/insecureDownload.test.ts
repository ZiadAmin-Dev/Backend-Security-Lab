import { describe, expect, it } from 'vitest';
import { guessableId, mayDownload, presignedValid } from '../src/insecureDownload.js';

/** Anyone can download anything, and ids are sequential. */
describe('vulnerable download (demonstration only)', () => {
  it('no ownership check', () => {
    expect(mayDownload('attacker', 'alice')).toBe(true);
    expect(guessableId('1001')).toBe(true);
  });

  it('a presigned link never expires', () => {
    expect(presignedValid(1000, 100_000_000)).toBe(true);
  });
});
