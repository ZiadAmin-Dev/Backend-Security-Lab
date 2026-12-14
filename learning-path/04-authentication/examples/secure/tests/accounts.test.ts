import { afterEach, describe, expect, it } from 'vitest';
import { createAuthService } from '../src/accounts.js';

describe('secure account service', () => {
  const auth = createAuthService(10);

  afterEach(() => auth.clear());

  const body = {
    email: 'user@example.test',
    password: 'lab-password-123',
  };

  it('registers with a server-assigned role and a bcrypt hash', async () => {
    const user = await auth.register(body);
    expect(user).toEqual({ email: body.email, role: 'user' });
    const hash = auth.readStoredHashes()[0];
    expect(hash).toBeDefined();
    expect(hash?.startsWith('$2')).toBe(true);
    expect(hash).not.toContain(body.password);
  });

  it('rejects a short password', async () => {
    await expect(auth.register({ ...body, password: 'short' })).rejects.toThrow(
      'Invalid registration input',
    );
  });

  it('does not accept a client-supplied role', async () => {
    await auth.register({ ...body, role: 'admin' });
    expect(auth.readUsers()[0]?.role).toBe('user');
  });

  it('authenticates a valid caller', async () => {
    await auth.register(body);
    const result = await auth.login(body);
    expect(result).toEqual({ ok: true, token: 'dummy-lab-token' });
  });

  it('returns the same error for unknown users and wrong passwords', async () => {
    await auth.register(body);
    const wrong = await auth.login({ ...body, password: 'wrong-password' });
    const unknown = await auth.login({ ...body, email: 'nobody@example.test' });
    expect(wrong).toEqual(unknown);
  });

  it('limits repeated failed attempts', async () => {
    await auth.register(body);
    for (let i = 0; i < 5; i++) {
      await auth.login({ ...body, password: `wrong-password-${i}` });
    }
    expect(auth.getFailureCount(body.email)).toBe(5);
    expect(await auth.login(body)).toEqual({
      ok: false,
      error: 'Invalid credentials',
    });
  });

  it('does not reveal whether a reset email exists', async () => {
    await auth.register(body);
    const known = await auth.requestReset({ email: body.email });
    const unknown = await auth.requestReset({ email: 'nobody@example.test' });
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
    expect(await auth.completeReset({ token, password: newPassword })).toEqual({
      ok: false,
    });
    expect(await auth.login({ email: body.email, password: newPassword })).toEqual({
      ok: true,
      token: 'dummy-lab-token',
    });
  });
});
