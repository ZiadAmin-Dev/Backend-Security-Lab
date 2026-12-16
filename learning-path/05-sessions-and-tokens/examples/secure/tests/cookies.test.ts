import { describe, expect, it } from 'vitest';
import { parseCookieHeader, safeSessionCookie, serializeCookie } from '../src/cookies.js';

/**
 * A cookie attribute that is missing is a browser behaviour you cannot see in
 * your code. These checks make the important ones explicit.
 */
describe('cookie attributes', () => {
  it('uses the strict host-prefixed session default', () => {
    const header = safeSessionCookie('dummy-session-value');
    expect(header).toContain('__Host-session=');
    expect(header).toContain('Secure');
    expect(header).toContain('HttpOnly');
    expect(header).toContain('SameSite=Lax');
    expect(header).toContain('Path=/');
    // Host-only means no Domain attribute at all.
    expect(header).not.toContain('Domain=');
  });

  it('refuses SameSite=None without Secure', () => {
    expect(() =>
      serializeCookie({
        name: 'sid',
        value: 'x',
        secure: false,
        httpOnly: true,
        sameSite: 'None',
      }),
    ).toThrow('SameSite=None requires Secure');
  });

  it('enforces the __Host- prefix rules', () => {
    expect(() =>
      serializeCookie({
        name: '__Host-sid',
        value: 'x',
        secure: true,
        httpOnly: true,
        sameSite: 'Lax',
        domain: 'example.test',
        path: '/',
      }),
    ).toThrow('must not set Domain');
  });

  it('parses what the browser would send back', () => {
    const parsed = parseCookieHeader('a=1; b=hello%20world');
    expect(parsed.a).toBe('1');
    expect(parsed.b).toBe('hello world');
  });
});
