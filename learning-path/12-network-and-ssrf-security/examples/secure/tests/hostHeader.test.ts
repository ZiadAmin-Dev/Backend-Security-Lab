import { describe, expect, it } from 'vitest';
import { isOriginForm, trustedClientIp, validateHostHeader } from '../src/hostHeader.js';

/** The Host header is a claim from the client, not the identity of the site. */
const allowed = new Set(['app.example', '::1']);

describe('host header', () => {
  it('accepts only an owned host on an allowed port', () => {
    expect(validateHostHeader('app.example', allowed)).toBe(true);
    expect(validateHostHeader('APP.EXAMPLE:443', allowed)).toBe(true);
    expect(validateHostHeader('[::1]', allowed)).toBe(true);
    expect(validateHostHeader('evil.example', allowed)).toBe(false);
    expect(validateHostHeader('app.example:8080', allowed)).toBe(false);
    expect(validateHostHeader(['app.example', 'evil.example'], allowed)).toBe(false);
  });

  it('refuses injection and absolute-form targets', () => {
    expect(validateHostHeader('app.example\r\nX-Admin: 1', allowed)).toBe(false);
    expect(validateHostHeader('http://evil.example/', allowed)).toBe(false);
    expect(validateHostHeader('user@app.example', allowed)).toBe(false);
    expect(isOriginForm('/orders?page=1')).toBe(true);
    expect(isOriginForm('http://evil.example/')).toBe(false);
    expect(isOriginForm('//evil.example/')).toBe(false);
  });

  it('trusts forwarding headers only behind proxies we control', () => {
    const trusted = new Set(['10.0.0.1', '10.0.0.2']);
    expect(trustedClientIp('203.0.113.9', ['spoofed'], trusted)).toBe('203.0.113.9');
    // The leftmost value is caller-controlled; the rightmost non-proxy was
    // appended by our own proxy, so it is the real client.
    expect(trustedClientIp('10.0.0.2', ['spoofed', '203.0.113.9', '10.0.0.1'], trusted))
      .toBe('203.0.113.9');
  });
});
