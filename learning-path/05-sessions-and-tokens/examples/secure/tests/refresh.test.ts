import { describe, expect, it } from 'vitest';
import { createRefreshStore } from '../src/refresh.js';

/**
 * Refresh tokens are longer-lived than access tokens, so these tests focus on
 * what happens when one is used twice: the whole family must die.
 */
describe('refresh rotation and reuse detection', () => {
  it('issues a different token on rotation', () => {
    const store = createRefreshStore();
    const first = store.issue('family-1');
    const second = store.rotate(first);
    expect(second).not.toBe(first);
  });

  it('revokes the family when an old token is reused', () => {
    const store = createRefreshStore();
    const first = store.issue('family-1');
    const second = store.rotate(first);

    // Either the client retried or an attacker used a copy. We can't tell, so
    // we treat it as theft and burn everything in the family.
    expect(() => store.rotate(first)).toThrow('Refresh token reuse detected');
    expect(store.isFamilyRevoked('family-1')).toBe(true);
    expect(() => store.rotate(second)).toThrow('Family revoked');
  });
});
