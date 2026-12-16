import { describe, expect, it } from 'vitest';
import { changeState, changeViaGet, trustReferer } from '../src/insecureCsrf.js';

/** A cross-site page can make all three of these requests in a victim's browser. */
describe('vulnerable CSRF defenses (demonstration only)', () => {
  it('a state change needs no token', () => {
    expect(changeState(undefined)).toContain('state changed');
  });

  it('a lookalike Referer passes the check', () => {
    expect(trustReferer('https://good.example.evil.test/forged')).toBe(true);
  });

  it('GET can change state', () => {
    expect(changeViaGet()).toBe('state changed by GET');
  });
});
