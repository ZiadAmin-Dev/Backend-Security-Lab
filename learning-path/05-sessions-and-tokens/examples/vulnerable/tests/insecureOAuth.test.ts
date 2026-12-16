import { describe, expect, it } from 'vitest';
import { authorize, buildApiUrl, exchange } from '../src/insecureOAuth.js';

/**
 * Each test here is a real OAuth or credential-exposure mistake you can make
 * without writing a single line of exploit code — just by being careless.
 */
describe('insecure OAuth flow (intentional weaknesses)', () => {
  it('accepts a redirect that merely contains the domain', () => {
    // A loose substring check is not exact registration. An attacker-controlled
    // URL that merely mentions example.com gets the authorization code.
    const result = authorize('https://attacker.test/?next=https://client.example.test/cb');
    expect(result.redirect).toContain('attacker.test');
  });

  it('allows the state parameter to be omitted', () => {
    const result = authorize('https://client.example.test/cb');
    // No state means the callback cannot be bound to the browser that started.
    expect(result).not.toHaveProperty('state');
  });

  it('allows the same code to be exchanged twice', () => {
    const { code } = authorize('https://client.example.test/cb', 'state-1234567890abcdef');
    expect(exchange(code).accessToken).toBe('fixed-access-token');
    expect(exchange(code).accessToken).toBe('fixed-access-token');
  });

  it('puts an API key into a URL', () => {
    const url = buildApiUrl('lab_secret_key');
    // Query strings land in history, proxy logs and Referer headers.
    expect(url).toContain('key=lab_secret_key');
  });
});
