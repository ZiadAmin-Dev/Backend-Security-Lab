import { describe, expect, it } from 'vitest';
import { pickFraming, reuseAfterError } from '../src/insecureFraming.js';

/** Two parsers, two lengths, one smuggled request. */
describe('vulnerable framing (demonstration only)', () => {
  it('lets Content-Length win when both headers are present', () => {
    expect(pickFraming([
      { name: 'Content-Length', value: '6' },
      { name: 'Transfer-Encoding', value: 'chunked' },
    ])).toBe('length:6');
  });

  it('ignores an obfuscated header name', () => {
    expect(pickFraming([{ name: 'Transfer-Encoding ', value: 'chunked' }])).toBe('none');
  });

  it('reuses a socket after a framing error', () => {
    expect(reuseAfterError()).toBe(true);
  });
});
