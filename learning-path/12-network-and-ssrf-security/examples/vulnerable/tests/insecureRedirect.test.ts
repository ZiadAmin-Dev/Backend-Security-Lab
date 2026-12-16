import { describe, expect, it } from 'vitest';
import { followBlindly } from '../src/insecureRedirect.js';

/** The first URL is checked once; every hop after it is trusted. */
describe('vulnerable redirect handling (demonstration only)', () => {
  it('follows a redirect into the metadata service', () => {
    expect(followBlindly('https://trusted.example/preview', [
      { status: 302, location: 'http://169.254.169.254/latest/meta-data/' },
    ])).toContain('169.254.169.254');
  });

  it('has no hop budget', () => {
    const loop = Array.from({ length: 50 }, () => ({ status: 302, location: 'https://trusted.example/loop' }));
    expect(followBlindly('https://trusted.example/start', loop)).toContain('/loop');
  });
});
