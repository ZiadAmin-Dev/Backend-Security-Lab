/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * Hey — before you read on, remember what this file is for. We are deliberately
 * writing the *wrong* version so you can point at a line and say "that's the
 * bug". Nothing here should ever leave the lab. No real emails, no real
 * passwords, no production database. Got it? Good.
 *
 * The whole service lives in memory and uses fake values. That keeps the
 * example small, but it also means a process restart wipes everything — which
 * is fine for a lesson, terrible for a real product.
 */

export interface UserRecord {
  readonly email: string;
  readonly password: string;
  readonly role: string;
}

// A plain Map is our "database". Two tenants would collide here, but we only
// need one tiny account to make the point.
const users = new Map<string, UserRecord>();

export function register(body: Record<string, unknown>): UserRecord {
  // Stop here for a second. `body` came from a network request, so it is
  // untrusted. We're just assuming it has the right shape. Later stages show
  // how to validate it properly — right now the assumption *is* the bug.
  const user: UserRecord = {
    email: String(body.email ?? ''),

    // Oof. This is the password, verbatim. If someone reads this map — a leaked
    // backup, a debug endpoint, an error page — they get every credential.
    password: String(body.password ?? ''),

    // And here the caller tells us who they are. Send `role: "admin"` at
    // registration and you've promoted yourself. The server never decides.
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

  // Notice what we're doing: we're telling the caller whether the account
  // exists. An attacker can walk a list of emails and learn which ones are
  // real before they even start guessing passwords. That's enumeration.
  if (user === undefined) {
    return { ok: false, message: 'User not found' };
  }
  if (user.password !== String(body.password ?? '')) {
    return { ok: false, message: 'Wrong password' };
  }

  // No attempt counter, no lockout, no event written down. A script can try
  // thousands of passwords and nobody sees a thing. We'll fix that in the
  // secure version and in Stage 16 (logging).
  return { ok: true, message: 'Welcome' };
}

export function requestReset(body: Record<string, unknown>): {
  ok: boolean;
  token: string;
} {
  const email = String(body.email ?? '');

  // A reset token is a temporary credential. Deriving it from the email plus
  // a constant means anyone who knows the format can compute it for any
  // account. Also notice the answer differs for unknown users — enumeration
  // again, but through the recovery path this time.
  return { ok: users.has(email), token: `reset-${email}-1234` };
}

export function readStore(): readonly UserRecord[] {
  // Test helper. In a real service this would be a direct database read —
  // which is exactly why you should never store passwords this way.
  return [...users.values()];
}

export function clearStore(): void {
  // We clean up between tests so one case can't leak state into the next.
  users.clear();
}
