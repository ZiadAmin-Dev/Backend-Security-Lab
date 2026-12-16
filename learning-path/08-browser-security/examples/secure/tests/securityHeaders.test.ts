import { describe, expect, it } from 'vitest';
import { hasNosniff, jsonResponse, securityHeaders, wouldSniff } from '../src/securityHeaders.js';

/** Headers are defence in depth. These tests check the hints are at least right. */
describe('security headers', () => {
  it('sets nosniff, framing and HSTS', () => {
    const headers = securityHeaders({ frame: 'DENY' });
    expect(hasNosniff(headers)).toBe(true);
    expect(headers['X-Frame-Options']).toBe('DENY');
    expect(headers['Strict-Transport-Security']).toContain('max-age=31536000');
    expect(headers['Referrer-Policy']).toBe('strict-origin-when-cross-origin');
  });

  it('refuses a useless HSTS lifetime', () => {
    expect(() => securityHeaders({ frame: 'DENY', hstsMaxAgeSeconds: 10 })).toThrow('too short');
  });

  it('labels JSON as JSON', () => {
    const response = jsonResponse({ ok: true });
    expect(response.headers['Content-Type']).toBe('application/json');
    expect(response.body).toBe('{"ok":true}');
  });

  it('recognises the sniffing risk', () => {
    // A browser that sniffs could parse this body as markup. The Content-Type
    // is the first control; nosniff is the second.
    expect(wouldSniff('text/html', '<script>alert(1)</script>')).toBe(true);
    expect(wouldSniff('application/json', '<script>alert(1)</script>')).toBe(false);
  });
});
