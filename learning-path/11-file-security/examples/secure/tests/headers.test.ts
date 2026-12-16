import { describe, expect, it } from 'vitest';
import { deliveryHeaders, mimeFor, safeDownloadName } from '../src/headers.js';

/** An uploaded file served inline in your origin can script against your users. */
describe('delivery headers', () => {
  it('forces download with a type derived from content', () => {
    const headers = deliveryHeaders('png', 'photo.png', true);
    expect(headers['Content-Type']).toBe('image/png');
    expect(headers['Content-Disposition']).toContain('attachment');
    expect(headers['X-Content-Type-Options']).toBe('nosniff');
    expect(headers['Cache-Control']).toContain('no-store');
  });

  it('refuses a type it cannot verify', () => {
    expect(mimeFor(null)).toBeNull();
    expect(mimeFor('javascript')).toBeNull();
    expect(() => deliveryHeaders(null, 'x.html', false)).toThrow('Unsupported');
  });

  it('sanitises the filename in the header', () => {
    const name = safeDownloadName('evil\r\nX-Admin: 1" ..\\/report.pdf');
    expect(name).not.toContain('\r');
    expect(name).not.toContain('\n');
    expect(name).not.toContain('"');
    expect(name.length).toBeLessThanOrEqual(100);
  });
});
