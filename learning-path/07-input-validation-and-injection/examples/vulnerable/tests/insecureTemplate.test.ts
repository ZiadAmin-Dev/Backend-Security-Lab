import { describe, expect, it } from 'vitest';
import { applyHeader, renderGreeting } from '../src/insecureTemplate.js';

/** Input walked into template source and into a header with no encoding. */
describe('vulnerable templates and headers (demonstration only)', () => {
  it('a name becomes markup instead of text', () => {
    const html = renderGreeting('<img onerror=alert(1)>');
    // An engine (or a browser) sees an element, not a quoted name.
    expect(html).toContain('<img onerror=alert(1)>');
  });

  it('template syntax in input is treated as code by a real engine', () => {
    expect(renderGreeting('{{7*7}}')).toContain('{{7*7}}');
  });

  it('CRLF in a header value becomes a second header', () => {
    const headers: Record<string, string> = {};
    applyHeader(headers, 'x-request-id', 'a\r\nX-Admin: 1');
    expect(headers['x-request-id']).toContain('\r\nX-Admin: 1');
  });
});
