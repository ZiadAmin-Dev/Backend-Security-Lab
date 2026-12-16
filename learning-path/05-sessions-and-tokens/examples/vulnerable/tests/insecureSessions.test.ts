import { afterEach, describe, expect, it } from 'vitest';
import {
  currentUser,
  logout,
  startSession,
} from '../src/insecureSessions.js';

/**
 * These tests document the attack, not the quality of the code. If a secure
 * change ever makes one fail, that is a good sign — update the comparison.
 */
describe('insecure session flow (intentional weaknesses)', () => {
  afterEach(() => {
    // The module has no clear(), so we revoke what each test created.
    logout('attacker-id');
    logout('victim-id');
  });

  it('accepts a session id chosen by the caller', () => {
    // An attacker plants `attacker-id` in the victim's browser before login.
    startSession('attacker-id', 'victim');
    expect(currentUser('attacker-id')).toBe('victim');
  });

  it('has no expiry, so an old id keeps working', () => {
    startSession('victim-id', 'victim');
    // There is no clock in this module at all. Time passing changes nothing.
    expect(currentUser('victim-id')).toBe('victim');
  });

  it('forgets the session completely on logout', () => {
    startSession('victim-id', 'victim');
    logout('victim-id');
    expect(currentUser('victim-id')).toBeNull();
  });
});
