import { describe, expect, it } from 'vitest';
import { handle } from '../src/insecureFunctionAccess.js';

/**
 * Two requests, both from a customer, both answered happily. Notice that
 * nowhere in this file does anyone ask "who are you?" — that is the point.
 */
describe('vulnerable function access (demonstration only)', () => {
  it('a guessed admin path works for any caller', () => {
    // `/api/admin/users` — guessed from the URL, not granted by a role.
    expect(handle('GET', '/api/admin/users', {})).toBe('exported all users');
  });

  it('changing the verb reaches a privileged operation', () => {
    expect(handle('GET', '/api/orders/o1', {})).toBe('ok');
    // Same order, one different word in the request. Refunded. Yikes.
    expect(handle('POST', '/api/orders/o1/refund', {})).toBe('refunded');
  });
});
