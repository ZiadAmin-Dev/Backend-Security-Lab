import { describe, expect, it } from 'vitest';
import { fetchTarget, hostFromString } from '../src/insecureUrl.js';

/** What the caller typed is treated as where the request goes. */
describe('vulnerable URL boundary (demonstration only)', () => {
  it('forwards any scheme and userinfo verbatim', () => {
    expect(fetchTarget('file:///etc/passwd')).toContain('file:///etc/passwd');
    expect(fetchTarget('http://user@127.0.0.1/')).toContain('user@127.0.0.1');
  });

  it('reads the wrong host from a userinfo trick', () => {
    expect(hostFromString('http://good.example@evil.example/')).toBe('good.example');
  });
});
