import { describe, expect, it } from 'vitest';
import { headers } from '../src/insecureHeaders.js';

/** Client type and filename flow straight into response headers. */
describe('vulnerable delivery headers (demonstration only)', () => {
  it('serves inline with a spoofed type', () => {
    const result = headers('text/html', 'report.pdf');
    expect(result['Content-Type']).toBe('text/html');
    expect(result['Content-Disposition']).toContain('inline');
  });

  it('allows CRLF in the filename', () => {
    const result = headers('text/html', 'x\r\nX-Admin: 1');
    expect(result['Content-Disposition']).toContain('\r\n');
  });
});
