import { describe, expect, it } from 'vitest';
import { hasActiveContent, looksLikePdf } from '../src/insecureContent.js';

/** A header check is treated as a full verdict. */
describe('vulnerable content inspection (demonstration only)', () => {
  it('a %PDF prefix is enough', () => {
    expect(looksLikePdf(new Uint8Array([0x25, 0x50, 0x00]))).toBe(true);
  });

  it('active content is invisible', () => {
    expect(hasActiveContent('/JavaScript (alert(1))')).toBe(false);
  });
});
