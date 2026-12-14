/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * A local in-memory account service that stores plain-text passwords, trusts
 * a client-supplied role, leaks account existence, and has no abuse limits.
 * Use only fake data. Do not deploy or connect to real systems.
 */

export interface UserRecord {
  readonly email: string;
  readonly password: string;
  readonly role: string;
}

const users = new Map<string, UserRecord>();

export function register(body: Record<string, unknown>): UserRecord {
  // Flaw: the body is trusted without runtime validation.
  const user: UserRecord = {
    email: String(body.email ?? ''),
    password: String(body.password ?? ''),
    role: String(body.role ?? 'user'),
  };
  users.set(user.email, user);
  return user;
}

export function login(body: Record<string, unknown>): {
  ok: boolean;
  message: string;
} {
  const email = String(body.email ?? '');
  const user = users.get(email);

  // Flaw: different messages reveal whether the account exists.
  if (user === undefined) {
    return { ok: false, message: 'User not found' };
  }
  if (user.password !== String(body.password ?? '')) {
    return { ok: false, message: 'Wrong password' };
  }

  // Flaw: no rate limit, session rotation, or security event.
  return { ok: true, message: 'Welcome' };
}

export function requestReset(body: Record<string, unknown>): {
  ok: boolean;
  token: string;
} {
  const email = String(body.email ?? '');
  // Flaw: a predictable token and a different answer for unknown users.
  return { ok: users.has(email), token: `reset-${email}-1234` };
}

export function readStore(): readonly UserRecord[] {
  return [...users.values()];
}

export function clearStore(): void {
  users.clear();
}
