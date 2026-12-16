import { describe, expect, it } from 'vitest';
import { allowedChunk, backoffMs, retryAllowed, withinLimits, type Budget } from '../src/requestBudget.js';

/** One request spends time, bytes, redirects and retries. All four are capped. */
const budget: Budget = { timeoutMs: 2_000, maxBytes: 1_000, maxRetries: 2, maxRedirects: 3 };

describe('request budget', () => {
  it('checks every dimension of the budget', () => {
    expect(withinLimits({ elapsedMs: 1_000, bytes: 500, retries: 1, redirects: 2 }, budget)).toBe(true);
    expect(withinLimits({ elapsedMs: 2_001, bytes: 0, retries: 0, redirects: 0 }, budget)).toBe(false);
    expect(withinLimits({ elapsedMs: 0, bytes: 1_001, retries: 0, redirects: 0 }, budget)).toBe(false);
    expect(withinLimits({ elapsedMs: 0, bytes: 0, retries: 3, redirects: 0 }, budget)).toBe(false);
    expect(withinLimits({ elapsedMs: 0, bytes: 0, retries: 0, redirects: 4 }, budget)).toBe(false);
  });

  it('stops a body before it grows past the cap', () => {
    expect(allowedChunk(900, 100, 1_000)).toBe(100);
    expect(allowedChunk(900, 101, 1_000)).toBe(-1);
  });

  it('retries only transient failures on idempotent methods', () => {
    expect(retryAllowed('GET', 503, 0, budget)).toBe(true);
    expect(retryAllowed('GET', 400, 0, budget)).toBe(false);
    expect(retryAllowed('POST', 500, 0, budget)).toBe(false);
    expect(retryAllowed('GET', 429, 2, budget)).toBe(false);
  });

  it('bounds exponential backoff and adds jitter', () => {
    expect(backoffMs(0, 100, 0, 1_000)).toBe(50);
    expect(backoffMs(1, 100, 0.99, 1_000)).toBe(199);
    expect(backoffMs(10, 100, 0.5, 1_000)).toBeLessThanOrEqual(1_000);
    expect(backoffMs(0, 100, 0, 1_000)).toBeLessThan(backoffMs(0, 100, 0.9, 1_000));
  });
});
