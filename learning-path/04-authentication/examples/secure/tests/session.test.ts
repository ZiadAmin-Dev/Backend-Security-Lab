import { describe, expect, it } from 'vitest';
import { createSessionStore } from '../src/session.js';

/**
 * Logout is easy to get wrong. These tests keep us honest: a token must stop
 * working the moment the user logs out, even if somebody kept a copy.
 */
describe('session logout', () => {
  it('resolves an issued token to its user', () => {
    const sessions = createSessionStore();
    const token = sessions.issue('user-1');
    // This is what a protected route would do on every request.
    expect(sessions.resolve(token)).toBe('user-1');
  });

  it('invalidates the token on logout', () => {
    const sessions = createSessionStore();
    const token = sessions.issue('user-1');

    sessions.logout(token);
    // Imagine an attacker saved this value before logout. It must be useless.
    expect(sessions.resolve(token)).toBeNull();
    expect(sessions.activeCount()).toBe(0);
  });

  it('treats an unknown token like a revoked one', () => {
    const sessions = createSessionStore();
    // No "invalid session id" versus "expired session" hints for callers.
    expect(sessions.resolve('made-up-token')).toBeNull();
  });
});
