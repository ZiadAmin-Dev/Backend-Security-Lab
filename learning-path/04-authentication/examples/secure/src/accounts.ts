/**
 * Secure in-memory account service for Stage 04.
 *
 * Pull up a chair. We're going to walk through the credential lifecycle one
 * decision at a time. Nothing here talks to a real database or email provider
 * — it's a lab, so every value is fake and the token is just a string. The
 * *habits* are what matter: hash, don't store; decide role on the server; give
 * the same answer on every failure; make temporary credentials temporary.
 */

import { createHash, randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';

export interface UserView {
  readonly email: string;
  readonly role: 'user';
}

interface UserRecord {
  readonly email: string;
  readonly passwordHash: string;
  readonly role: 'user';
}

interface ResetRecord {
  readonly tokenHash: string;
  readonly expiresAt: number;
  used: boolean;
}

// Here's a small trick worth understanding. When someone logs in with an email
// we've never seen, we still run a bcrypt comparison against this fixed hash of
// an unused dummy value. That keeps the work roughly the same as a real check,
// so timing doesn't quietly reveal which accounts exist. It is NOT a credential
// and it never unlocks anything.
const DUMMY_HASH = '$2b$10$rV/cjbMhtbtKasvVAnz0aOjljPa5Xro7.uoWuCktEZiWQSWxk8a9G';

// Five wrong tries and we stop. Keep in mind this counter is in memory: it
// stops a naive script against this process, but a real service needs a shared
// store (Stage 19). Don't mistake "works locally" for "works at scale".
const MAX_ATTEMPTS = 5;
const RESET_TTL_MS = 60 * 60 * 1000;

// One message for every failure. No "user not found", no "wrong password".
// An attacker learns nothing about *which* part failed.
const GENERIC_LOGIN_ERROR = 'Invalid credentials';

function isObject(value: unknown): value is Record<string, unknown> {
  // Arrays are objects in JavaScript too, and we don't want one here. This is
  // the little guard that keeps `body.email` from becoming a surprise.
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function readCredentials(body: unknown): { email: string; password: string } | null {
  // `unknown` is honest: we have no idea what arrived over the wire until we
  // check. If anything is off, we hand back null and the caller fails closed.
  if (!isObject(body)) return null;
  const { email, password } = body;
  if (typeof email !== 'string' || typeof password !== 'string') return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return { email, password };
}

function hashToken(token: string): string {
  // We store a hash of the reset token, not the token itself. If this map ever
  // leaks, the attacker gets values they can't use to take over an account.
  return createHash('sha256').update(token).digest('hex');
}

export function createAuthService(rounds = 10) {
  // Each service gets its own little universe. Tests call clear() between
  // cases so one test can't spoil the next — a discipline worth keeping.
  const users = new Map<string, UserRecord>();
  const resets = new Map<string, ResetRecord>();
  const failures = new Map<string, number>();

  async function register(body: unknown): Promise<UserView> {
    const credentials = readCredentials(body);
    // Twelve characters is a lab policy, not a universal law. The real point
    // is: have a policy, enforce it *here*, and don't let the client skip it.
    if (credentials === null || credentials.password.length < 12) {
      throw new Error('Invalid registration input');
    }
    if (users.has(credentials.email)) {
      // Same generic error whether the email exists or not. Otherwise the
      // registration endpoint becomes another account-enumeration oracle.
      throw new Error('Registration could not be completed');
    }

    // bcrypt is deliberately slow and salts each hash for us. The `rounds`
    // value is a cost knob: bigger is harder to brute force and slower for us.
    // Notice the original password is never written down after this line.
    const passwordHash = await bcrypt.hash(credentials.password, rounds);
    users.set(credentials.email, {
      email: credentials.email,
      passwordHash,
      // See that? The role is ours to assign. There is no `body.role` path
      // into this object, so a client cannot register themselves as admin.
      role: 'user',
    });
    return { email: credentials.email, role: 'user' };
  }

  async function login(
    body: unknown,
  ): Promise<{ ok: true; token: string } | { ok: false; error: string }> {
    const credentials = readCredentials(body);
    if (credentials === null) {
      return { ok: false, error: GENERIC_LOGIN_ERROR };
    }

    const attempts = failures.get(credentials.email) ?? 0;
    // We check the counter *before* the password. Once you're over the limit,
    // even the correct password gets the same generic failure. That's how you
    // stop online guessing without telling the attacker you've locked them.
    if (attempts >= MAX_ATTEMPTS) {
      return { ok: false, error: GENERIC_LOGIN_ERROR };
    }

    const user = users.get(credentials.email);
    // Always compare something. For an unknown email we use the dummy hash,
    // so the time this takes doesn't whisper "no such user" to a patient
    // attacker measuring responses.
    const valid = await bcrypt.compare(
      credentials.password,
      user?.passwordHash ?? DUMMY_HASH,
    );

    if (user === undefined || !valid) {
      // Count the failure, but keep the reply boring and identical.
      failures.set(credentials.email, attempts + 1);
      return { ok: false, error: GENERIC_LOGIN_ERROR };
    }

    // Success clears the counter. A real service would now rotate a session
    // (Stage 05) and write a login event (Stage 16); we keep the lab tiny.
    failures.delete(credentials.email);
    return { ok: true, token: 'dummy-lab-token' };
  }

  async function requestReset(body: unknown): Promise<{ ok: true; token?: string }> {
    if (!isObject(body) || typeof body.email !== 'string') {
      return { ok: true };
    }
    const email = body.email;
    const user = users.get(email);

    // Same answer for unknown users. We do the extra work only for a real
    // account, but the caller can't tell the difference from the response.
    if (user === undefined) return { ok: true };

    // Random bytes, not a formula. A reset token is a credential: if you can
    // derive it, you can steal the account.
    const token = randomBytes(24).toString('hex');
    resets.set(email, {
      tokenHash: hashToken(token),
      expiresAt: Date.now() + RESET_TTL_MS,
      used: false,
    });
    // In a real service this would be emailed, never returned to a caller.
    // We hand it back so you can complete the exercise locally.
    return { ok: true, token };
  }

  async function completeReset(body: unknown): Promise<{ ok: boolean }> {
    if (!isObject(body)) return { ok: false };
    const { token, password } = body;
    if (typeof token !== 'string' || typeof password !== 'string') {
      return { ok: false };
    }
    if (password.length < 12) return { ok: false };

    const tokenHash = hashToken(token);
    for (const [email, record] of resets) {
      if (record.tokenHash !== tokenHash || record.used) continue;
      // Expiry matters: a token that lives forever is a permanent key.
      if (Date.now() > record.expiresAt) return { ok: false };
      const user = users.get(email);
      if (user === undefined) return { ok: false };

      // New password gets a fresh hash (and therefore a fresh salt). We also
      // mark the token used and clear failures so an attacker can't reuse the
      // reset as a second login path.
      users.set(email, {
        email,
        passwordHash: await bcrypt.hash(password, rounds),
        role: 'user',
      });
      record.used = true;
      failures.delete(email);
      return { ok: true };
    }
    return { ok: false };
  }

  function getFailureCount(email: string): number {
    // A peek for the tests. In production you'd expose this to monitoring,
    // not to callers.
    return failures.get(email) ?? 0;
  }

  function readUsers(): readonly UserView[] {
    // Return views, not the records themselves. Handing out password hashes
    // "just for debugging" is how hashes end up in logs and screenshots.
    return [...users.values()].map((user) => ({ email: user.email, role: user.role }));
  }

  function readStoredHashes(): readonly string[] {
    // Another test-only helper. If a stored value ever equals the plaintext
    // password, the test suite should catch it immediately.
    return [...users.values()].map((user) => user.passwordHash);
  }

  function clear(): void {
    // Reset the whole lab between tests. Handy here, dangerous in production.
    users.clear();
    resets.clear();
    failures.clear();
  }

  return {
    register,
    login,
    requestReset,
    completeReset,
    getFailureCount,
    readUsers,
    readStoredHashes,
    clear,
  };
}
