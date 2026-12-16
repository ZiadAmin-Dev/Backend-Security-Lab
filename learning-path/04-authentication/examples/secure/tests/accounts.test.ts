import { afterEach, describe, expect, it } from 'vitest';
import { createAuthService } from '../src/accounts.js';

/**
 * These tests are the receipt for the secure implementation. Each one makes a
 * claim you could otherwise only *believe*: "we hash", "we don't enumerate",
 * "we stop repeated guesses". Keep them close to the code they prove.
 */
describe('secure account service', () => {
  // A fresh service per case. Otherwise a failed-attempt counter from test
  // three could quietly make test five pass for the wrong reason.
  const auth = createAuthService(10);

  afterEach(() => auth.clear());

  const body = {
    email: 'user@example.test',
    password: 'lab-password-123',
  };

  it('registers with a server-assigned role and a bcrypt hash', async () => {
    const user = await auth.register(body);
    // Role comes back as 'user' even though the caller didn't ask for one.
    expect(user).toEqual({ email: body.email, role: 'user' });

    const hash = auth.readStoredHashes()[0];
    expect(hash).toBeDefined();
    // The '$2' prefix tells us bcrypt produced it, not a generic hash.
    expect(hash?.startsWith('$2')).toBe(true);
    // And the original password should be nowhere inside that hash.
    expect(hash).not.toContain(body.password);
  });

  it('rejects a short password', async () => {
    // The policy is enforced at the boundary, not left to a frontend that an
    // attacker can bypass with curl.
    await expect(auth.register({ ...body, password: 'short' })).rejects.toThrow(
      'Invalid registration input',
    );
  });

  it('does not accept a client-supplied role', async () => {
    // Try the escalation. It should be ignored, not rejected loudly — we
    // simply never read that field.
    await auth.register({ ...body, role: 'admin' });
    expect(auth.readUsers()[0]?.role).toBe('user');
  });

  it('authenticates a valid caller', async () => {
    await auth.register(body);
    // Happy path matters too. Security controls that break real users get
    // turned off, which is worse than no control at all.
    const result = await auth.login(body);
    expect(result).toEqual({ ok: true, token: 'dummy-lab-token' });
  });

  it('returns the same error for unknown users and wrong passwords', async () => {
    await auth.register(body);
    const wrong = await auth.login({ ...body, password: 'wrong-password' });
    const unknown = await auth.login({ ...body, email: 'nobody@example.test' });
    // If these differ, you've built an account-checking tool for attackers.
    expect(wrong).toEqual(unknown);
  });

  it('limits repeated failed attempts', async () => {
    await auth.register(body);
    // Five wrong guesses fill the bucket...
    for (let i = 0; i < 5; i++) {
      await auth.login({ ...body, password: `wrong-password-${i}` });
    }
    expect(auth.getFailureCount(body.email)).toBe(5);
    // ...and now even the right password is refused. No "you are locked out"
    // message either, so the caller learns nothing about our counter.
    expect(await auth.login(body)).toEqual({
      ok: false,
      error: 'Invalid credentials',
    });
  });

  it('does not reveal whether a reset email exists', async () => {
    await auth.register(body);
    const known = await auth.requestReset({ email: body.email });
    const unknown = await auth.requestReset({ email: 'nobody@example.test' });
    // Both say "ok". Only the real account gets a token behind the scenes.
    expect(unknown).toEqual({ ok: true });
    expect(unknown.token).toBeUndefined();
    expect(known.token).toBeDefined();
  });

  it('allows one single-use reset and rejects replay', async () => {
    await auth.register(body);
    const { token } = await auth.requestReset({ email: body.email });
    expect(token).toBeDefined();

    const newPassword = 'another-lab-password';
    expect(await auth.completeReset({ token, password: newPassword })).toEqual({
      ok: true,
    });
    // Same token a second time must fail. A reusable reset token is just a
    // backup password that never expires.
    expect(await auth.completeReset({ token, password: newPassword })).toEqual({
      ok: false,
    });
    expect(await auth.login({ email: body.email, password: newPassword })).toEqual({
      ok: true,
      token: 'dummy-lab-token',
    });
  });
});
