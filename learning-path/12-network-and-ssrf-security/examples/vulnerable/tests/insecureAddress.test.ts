import { describe, expect, it } from 'vitest';
import { connectWithAnotherLookup, looksSafe } from '../src/insecureAddress.js';

/** A string blocklist and a second lookup lose to any address spelling. */
describe('vulnerable address check (demonstration only)', () => {
  it('misses alternate spellings of loopback', () => {
    expect(looksSafe('127.1')).toBe(true);
    expect(looksSafe('2130706433')).toBe(true);
  });

  it('checks one answer and connects to another', () => {
    expect(connectWithAnotherLookup('preview.example', '93.184.216.34', '169.254.169.254'))
      .toContain('169.254.169.254');
  });
});
