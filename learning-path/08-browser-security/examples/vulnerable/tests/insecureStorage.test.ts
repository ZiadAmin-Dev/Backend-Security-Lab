import { describe, expect, it } from 'vitest';
import { readAccessToken, sessionCookie, storeAccessToken } from '../src/insecureStorage.js';

/** Fake values only. The point is who can read them, not what they are. */
describe('vulnerable browser storage (demonstration only)', () => {
  it('a script-readable store keeps the token available to XSS', () => {
    storeAccessToken('lab_access_token');
    expect(readAccessToken()).toBe('lab_access_token');
  });

  it('the cookie is shared with subdomains and sent without HTTPS', () => {
    const cookie = sessionCookie('abc');
    expect(cookie).toContain('Domain=.example.test');
    expect(cookie).toContain('SameSite=None');
    expect(cookie).not.toContain('HttpOnly');
    expect(cookie).not.toContain('Secure');
  });
});
