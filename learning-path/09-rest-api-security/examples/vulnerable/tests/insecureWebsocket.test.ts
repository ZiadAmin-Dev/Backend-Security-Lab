import { describe, expect, it } from 'vitest';
import { allowUpgrade, authorizeAction, withinLimit } from '../src/insecureWebsocket.js';

/** A malicious page can make all of these decisions succeed. */
describe('vulnerable WebSocket defenses (demonstration only)', () => {
  it('accepts plaintext, any origin and a token in the URL', () => {
    expect(allowUpgrade({ scheme: 'ws', origin: 'https://evil.test', tokenInUrl: true })).toBe(true);
  });

  it('a reader connection can delete', () => {
    expect(authorizeAction(['reader'], 'delete')).toBe(true);
  });

  it('there is no frame size limit', () => {
    expect(withinLimit(50 * 1024 * 1024)).toBe(true);
  });
});
