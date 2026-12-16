import { describe, expect, it } from 'vitest';
import { readForever, retryForever, retryNow } from '../src/insecureBudget.js';

/** No ceiling means one caller can spend the whole service. */
describe('vulnerable request budget (demonstration only)', () => {
  it('reads an unbounded body', () => {
    expect(readForever([1_000_000, 1_000_000, 1_000_000])).toBe(3_000_000);
  });

  it('retries immediately and without limit', () => {
    expect(retryForever(200)).toBe(true);
    expect(retryNow(200)).toBe(0);
  });
});
