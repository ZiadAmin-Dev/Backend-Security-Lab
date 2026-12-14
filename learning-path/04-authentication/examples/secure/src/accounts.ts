/**
 * Secure in-memory account service for Stage 04.
 *
 * Demonstrates a hardened credential lifecycle without a database. All data
 * is fake, the token is a dummy value, and no external service is contacted.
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

// A fixed bcrypt hash of an unused dummy value keeps comparison work similar
// for unknown users. It is not a credential and never unlocks an account.
const DUMMY_HASH = '$2b$10$rV/cjbMhtbtKasvVAnz0aOjljPa5Xro7.uoWuCktEZiWQSWxk8a9G';
const MAX_ATTEMPTS = 5;
const RESET_TTL_MS = 60 * 60 * 1000;
const GENERIC_LOGIN_ERROR = 'Invalid credentials';

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function readCredentials(body: unknown): { email: string; password: string } | null {
  if (!isObject(body)) return null;
  const { email, password } = body;
  if (typeof email !== 'string' || typeof password !== 'string') return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return { email, password };
}

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function createAuthService(rounds = 10) {
  const users = new Map<string, UserRecord>();
  const resets = new Map<string, ResetRecord>();
  const failures = new Map<string, number>();

  async function register(body: unknown): Promise<UserView> {
    const credentials = readCredentials(body);
    if (credentials === null || credentials.password.length < 12) {
      throw new Error('Invalid registration input');
    }
    if (users.has(credentials.email)) {
      // The client never chooses a role; privileged fields are ignored.
      throw new Error('Registration could not be completed');
    }
    const passwordHash = await bcrypt.hash(credentials.password, rounds);
    users.set(credentials.email, {
      email: credentials.email,
      passwordHash,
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
    if (attempts >= MAX_ATTEMPTS) {
      return { ok: false, error: GENERIC_LOGIN_ERROR };
    }

    const user = users.get(credentials.email);
    // Compare against a dummy hash for unknown users to reduce timing signal.
    const valid = await bcrypt.compare(
      credentials.password,
      user?.passwordHash ?? DUMMY_HASH,
    );

    if (user === undefined || !valid) {
      failures.set(credentials.email, attempts + 1);
      return { ok: false, error: GENERIC_LOGIN_ERROR };
    }

    failures.delete(credentials.email);
    return { ok: true, token: 'dummy-lab-token' };
  }

  async function requestReset(body: unknown): Promise<{ ok: true; token?: string }> {
    if (!isObject(body) || typeof body.email !== 'string') {
      return { ok: true };
    }
    const email = body.email;
    const user = users.get(email);
    // Same response for unknown users avoids account enumeration.
    if (user === undefined) return { ok: true };

    const token = randomBytes(24).toString('hex');
    resets.set(email, {
      tokenHash: hashToken(token),
      expiresAt: Date.now() + RESET_TTL_MS,
      used: false,
    });
    // In a real service the token would be emailed, never returned to a caller.
    // Returning it here makes the local exercise repeatable.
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
      if (Date.now() > record.expiresAt) return { ok: false };
      const user = users.get(email);
      if (user === undefined) return { ok: false };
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
    return failures.get(email) ?? 0;
  }

  function readUsers(): readonly UserView[] {
    return [...users.values()].map((user) => ({ email: user.email, role: user.role }));
  }

  function readStoredHashes(): readonly string[] {
    return [...users.values()].map((user) => user.passwordHash);
  }

  function clear(): void {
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
