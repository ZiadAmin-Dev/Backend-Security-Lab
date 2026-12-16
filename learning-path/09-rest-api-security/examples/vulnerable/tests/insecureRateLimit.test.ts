import { describe, expect, it } from 'vitest';
import { allow, withinBudget } from '../src/insecureRateLimit.js';

/** A global counter, no refill, no cost, no money ceiling. */
describe('vulnerable rate limiting (demonstration only)', () => {
  it('one global counter is exhausted for everybody', () => {
    for (let i = 0; i < 100; i++) expect(allow('alice', 0)).toBe(true);
    expect(allow('bob', 0)).toBe(false); // bob did nothing wrong
    // Time passing changes nothing — there is no refill.
    expect(allow('alice', 60000)).toBe(false);
  });

  it('paid upstream calls have no budget', () => {
    expect(withinBudget(100000, 999999, 100)).toBe(true);
  });
});
