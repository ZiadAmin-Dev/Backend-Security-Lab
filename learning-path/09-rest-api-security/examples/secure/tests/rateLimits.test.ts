import { describe, expect, it } from 'vitest';
import { createRateLimiter, createTokenBucket, withinSpendingCap } from '../src/rateLimits.js';

/** Time is passed in, so a test can prove refill without waiting. */
describe('rate and cost limits', () => {
  it('allows a burst then refills over time', () => {
    const bucket = createTokenBucket({ capacity: 3, refillPerSecond: 1 });
    expect(bucket.allow(0)).toBe(true);
    expect(bucket.allow(0)).toBe(true);
    expect(bucket.allow(0)).toBe(true);
    expect(bucket.allow(0)).toBe(false); // bucket is empty
    // One second later, one token is back.
    expect(bucket.allow(1000)).toBe(true);
  });

  it('charges more for expensive operations', () => {
    const bucket = createTokenBucket({ capacity: 3, refillPerSecond: 1 });
    expect(bucket.allow(0, 3)).toBe(true);
    expect(bucket.allow(0, 1)).toBe(false);
  });

  it('keeps clients in separate buckets and refuses unknown classes', () => {
    const limiter = createRateLimiter({ read: { capacity: 2, refillPerSecond: 1 }, write: { capacity: 1, refillPerSecond: 1 } });
    expect(limiter.allow('read', 'alice', 0)).toBe(true);
    expect(limiter.allow('read', 'bob', 0)).toBe(true);
    expect(limiter.allow('admin', 'alice', 0, 1)).toBe(false); // no such bucket
    expect(limiter.retryAfter('read', 'alice')).toBeGreaterThanOrEqual(1);
  });

  it('caps spending before a paid upstream call', () => {
    expect(withinSpendingCap(1, 99, 100)).toBe(true);
    expect(withinSpendingCap(2, 99, 100)).toBe(false);
  });
});
