import { describe, expect, it } from 'vitest';
import { headers, jsonResponse } from '../src/insecureHeaders.js';

/** Wrong labels and obsolete directives make the browser's job unsafe. */
describe('vulnerable headers (demonstration only)', () => {
  it('uses an obsolete framing value and omits nosniff', () => {
    expect(headers()['X-Frame-Options']).toBe('ALLOW-FROM https://friend.test');
    expect(headers()['X-Content-Type-Options']).toBeUndefined();
  });

  it('serves JSON as HTML', () => {
    expect(jsonResponse({ ok: true }).headers['Content-Type']).toBe('text/html');
  });
});
