import { describe, expect, it } from 'vitest';
import {
  checkFetchMetadata,
  checkOrigin,
  createCsrfGuard,
  requireStateChange,
} from '../src/csrf.js';

const guard = createCsrfGuard('lab-secret');

/**
 * A cross-site request has the cookies but not the token. Every test here is
 * a request an attacker might actually be able to make from another page.
 */
describe('CSRF defenses', () => {
  it('binds a token to one session', () => {
    const alice = guard.issue('session-a');
    const bob = guard.issue('session-b');
    expect(guard.verify(alice, 'session-a')).toBe(true);
    // A valid token for Alice must not work for Bob.
    expect(guard.verify(alice, 'session-b')).toBe(false);
    expect(guard.verify(bob, 'session-b')).toBe(true);
  });

  it('refuses missing, malformed and forged tokens', () => {
    expect(guard.verify(undefined, 'session-a')).toBe(false);
    expect(guard.verify('not-a-token', 'session-a')).toBe(false);
    const nonce = guard.issue('session-a').split('.')[0] ?? '';
    expect(guard.verify(`${nonce}.deadbeef`, 'session-a')).toBe(false);
  });

  it('compares origins exactly', () => {
    expect(checkOrigin('https://good.example', 'https://good.example')).toBe(true);
    // `includes` would have waved this through.
    expect(checkOrigin('https://good.example.evil.test', 'https://good.example')).toBe(false);
    expect(checkOrigin(undefined, 'https://good.example')).toBe(false);
  });

  it('treats cross-site state changes as untrusted', () => {
    expect(checkFetchMetadata('same-origin', 'POST')).toBe(true);
    expect(checkFetchMetadata('cross-site', 'POST')).toBe(false);
    expect(checkFetchMetadata('cross-site', 'GET')).toBe(true);
    // Missing headers are unknown, not harmless.
    expect(checkFetchMetadata(undefined, 'POST')).toBe(false);
  });

  it('requires the token only for state-changing methods', () => {
    expect(() => requireStateChange('POST', undefined, 'session-a', guard)).toThrow('CSRF');
    const token = guard.issue('session-a');
    expect(() => requireStateChange('POST', token, 'session-a', guard)).not.toThrow();
    expect(() => requireStateChange('GET', undefined, 'session-a', guard)).not.toThrow();
  });
});
