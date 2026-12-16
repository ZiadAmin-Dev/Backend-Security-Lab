import { describe, expect, it } from 'vitest';
import { createSessionManager } from '../src/sessions.js';

/**
 * These tests are the proof that our session rules are real, not just notes
 * in a README. Each one corresponds to a failure mode from the curriculum.
 */
describe('secure session lifecycle', () => {
  it('rotates the id at login so fixation cannot survive', () => {
    const sessions = createSessionManager();
    const planted = sessions.issue('attacker');
    const fresh = sessions.rotateOnLogin(planted, 'user-1');

    // The victim now uses `fresh`. The planted id must be dead.
    expect(fresh).not.toBe(planted);
    expect(sessions.resolve(planted)).toBeNull();
    expect(sessions.resolve(fresh)).toBe('user-1');
  });

  it('expires an idle session', () => {
    const sessions = createSessionManager({ idleMs: 1000, absoluteMs: 100000 });
    const id = sessions.issue('user-1', 0);
    expect(sessions.resolve(id, 999)).toBe('user-1');
    // Idle time is measured from the *last* access, so jump past that point.
    expect(sessions.resolve(id, 2000)).toBeNull();
  });

  it('enforces an absolute lifetime even when active', () => {
    const sessions = createSessionManager({ idleMs: 100000, absoluteMs: 2000 });
    const id = sessions.issue('user-1', 0);
    expect(sessions.resolve(id, 1999)).toBe('user-1');
    // Keep touching it all you like — eight hours still means eight hours.
    expect(sessions.resolve(id, 2001)).toBeNull();
  });

  it('revokes all sessions after a privilege change', () => {
    const sessions = createSessionManager();
    const a = sessions.issue('user-1');
    const b = sessions.issue('user-1');
    sessions.revokeAllForUser('user-1');
    expect(sessions.resolve(a)).toBeNull();
    expect(sessions.resolve(b)).toBeNull();
  });
});
