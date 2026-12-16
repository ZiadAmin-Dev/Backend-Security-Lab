import { describe, expect, it } from 'vitest';
import { mask, shouldDelete, wholeRecord } from '../src/insecureClassification.js';

/** Every stored field comes back, forever, with "masking" that changes nothing. */
describe('vulnerable classification (demonstration only)', () => {
  it('returns internal fields to everyone', () => {
    expect(wholeRecord({ id: 'o1', ssn: '000-00-0000' })).toHaveProperty('ssn');
  });

  it('does not actually mask and never deletes', () => {
    expect(mask('alice@gmail.com')).toBe('alice@gmail.com');
    expect(shouldDelete(0, 999 * 86_400_000, 7)).toBe(false);
  });
});
