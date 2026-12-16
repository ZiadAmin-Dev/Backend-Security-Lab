import { describe, expect, it } from 'vitest';
import { handle } from '../src/insecureFunctionAccess.js';

describe('vulnerable function access (demonstration only)', () => {
  it('a guessed admin path works for any caller', () => {
    expect(handle('GET', '/api/admin/users', {})).toBe('exported all users');
  });

  it('changing the verb reaches a privileged operation', () => {
    expect(handle('GET', '/api/orders/o1', {})).toBe('ok');
    expect(handle('POST', '/api/orders/o1/refund', {})).toBe('refunded');
  });
});
