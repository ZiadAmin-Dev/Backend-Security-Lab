import { afterEach, describe, expect, it } from 'vitest';
import {
  clearStore,
  login,
  readStore,
  register,
  requestReset,
} from '../src/accounts.js';

/**
 * These tests are not checking quality — they're documenting damage.
 * Read each one as "here is exactly how the insecure version fails".
 * If one of these ever stops failing, something changed in the vulnerable
 * example and you should look at it before trusting the comparison.
 */
describe('vulnerable account service (intentional weaknesses)', () => {
  afterEach(() => clearStore());

  it('stores the password in plain text', () => {
    register({ email: 'a@example.test', password: 'lab-password-123' });
    // Go on, look at the store. The password is sitting there in full.
    expect(readStore()[0]?.password).toBe('lab-password-123');
  });

  it('accepts a client-supplied privileged role', () => {
    const user = register({
      email: 'a@example.test',
      password: 'lab-password-123',
      role: 'admin',
    });
    // The caller asked to be admin and we just said yes. No server check.
    expect(user.role).toBe('admin');
  });

  it('reveals whether an account exists', () => {
    register({ email: 'a@example.test', password: 'lab-password-123' });
    const known = login({ email: 'a@example.test', password: 'wrong' });
    const unknown = login({ email: 'nobody@example.test', password: 'wrong' });
    // Two different messages = a free "does this account exist?" oracle.
    expect(known.message).not.toBe(unknown.message);
  });

  it('has no attempt limit', () => {
    register({ email: 'a@example.test', password: 'lab-password-123' });
    // Ten wrong guesses, and the service never complains. A real attacker
    // would send ten thousand. The point is that nothing here slows them.
    for (let i = 0; i < 10; i++) {
      login({ email: 'a@example.test', password: `wrong-${i}` });
    }
    expect(
      login({ email: 'a@example.test', password: 'lab-password-123' }).ok,
    ).toBe(true);
  });

  it('uses a predictable reset token', () => {
    register({ email: 'a@example.test', password: 'lab-password-123' });
    // You could guess this token without any access to the server at all.
    expect(requestReset({ email: 'a@example.test' }).token).toBe(
      'reset-a@example.test-1234',
    );
  });
});
