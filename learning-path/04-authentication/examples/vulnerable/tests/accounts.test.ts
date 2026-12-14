import { afterEach, describe, expect, it } from 'vitest';
import {
  clearStore,
  login,
  readStore,
  register,
  requestReset,
} from '../src/accounts.js';

/** These tests document insecure behavior; they are not safety claims. */
describe('vulnerable account service (intentional weaknesses)', () => {
  afterEach(() => clearStore());

  it('stores the password in plain text', () => {
    register({ email: 'a@example.test', password: 'lab-password-123' });
    expect(readStore()[0]?.password).toBe('lab-password-123');
  });

  it('accepts a client-supplied privileged role', () => {
    const user = register({
      email: 'a@example.test',
      password: 'lab-password-123',
      role: 'admin',
    });
    expect(user.role).toBe('admin');
  });

  it('reveals whether an account exists', () => {
    register({ email: 'a@example.test', password: 'lab-password-123' });
    const known = login({ email: 'a@example.test', password: 'wrong' });
    const unknown = login({ email: 'nobody@example.test', password: 'wrong' });
    expect(known.message).not.toBe(unknown.message);
  });

  it('has no attempt limit', () => {
    register({ email: 'a@example.test', password: 'lab-password-123' });
    for (let i = 0; i < 10; i++) {
      login({ email: 'a@example.test', password: `wrong-${i}` });
    }
    expect(
      login({ email: 'a@example.test', password: 'lab-password-123' }).ok,
    ).toBe(true);
  });

  it('uses a predictable reset token', () => {
    register({ email: 'a@example.test', password: 'lab-password-123' });
    expect(requestReset({ email: 'a@example.test' }).token).toBe(
      'reset-a@example.test-1234',
    );
  });
});
