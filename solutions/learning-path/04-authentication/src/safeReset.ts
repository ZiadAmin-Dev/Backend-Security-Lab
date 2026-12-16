/**
 * Complete solution for the Stage 04 challenge exercise.
 *
 * Come sit down — let's talk through why this file looks the way it does.
 * The broken version used a token anyone could derive from an email address.
 * We're replacing that with a real temporary credential: random to create,
 * hashed at rest, short-lived, and usable exactly once. Those four properties
 * are the whole lesson; the rest is plumbing.
 */

import { createHash, randomBytes } from 'node:crypto';

export interface ResetOptions {
  readonly ttlMs?: number;
  readonly now?: () => number;
}

interface ResetRecord {
  readonly tokenHash: string;
  readonly expiresAt: number;
  used: boolean;
}

function hashToken(token: string): string {
  // We hash before storing so a read of this map doesn't hand over usable
  // credentials. The hash is one-way; the original token is shown only once.
  return createHash('sha256').update(token).digest('hex');
}

export function createResetService(options: ResetOptions = {}) {
  const ttlMs = options.ttlMs ?? 60 * 60 * 1000;
  // Passing `now` in lets the expiry test jump forward in time instead of
  // sleeping for an hour. That's a testing seam, not a production feature.
  const now = options.now ?? Date.now;
  const accounts = new Set(['user@example.test', 'admin@example.test']);
  const resets = new Map<string, ResetRecord>();

  function requestReset(email: string): { ok: true; token?: string } {
    // Same reply for every email. If unknown accounts got a different answer,
    // this endpoint would tell an attacker which mailboxes are real.
    if (!accounts.has(email)) return { ok: true };

    // Never build the token out of the email or a counter. randomBytes gives
    // each request a value an attacker can't predict from previous ones.
    const token = randomBytes(24).toString('hex');
    resets.set(email, {
      tokenHash: hashToken(token),
      expiresAt: now() + ttlMs,
      used: false,
    });
    // The lab hands the token back so you can finish the flow. Real services
    // email it to the verified address and never return it in a response.
    return { ok: true, token };
  }

  function completeReset(email: string, token: string): { ok: boolean } {
    const record = resets.get(email);
    // No record, or a record already spent? Same boring failure either way.
    if (record === undefined || record.used) return { ok: false };
    // A token that lives forever is a permanent spare password. Always check
    // the clock against an explicit expiry.
    if (now() > record.expiresAt) return { ok: false };
    if (hashToken(token) !== record.tokenHash) return { ok: false };

    // Burn it on success. A reusable reset token is just another credential
    // that never rotates, and replay is the easiest attack on this flow.
    record.used = true;
    return { ok: true };
  }

  function readResets(): Record<string, { tokenHash: string; used: boolean }> {
    // A look into the store for the tests. Notice it exposes hashes only —
    // no raw tokens, which is exactly the property we want to prove.
    const result: Record<string, { tokenHash: string; used: boolean }> = {};
    for (const [email, record] of resets) {
      result[email] = { tokenHash: record.tokenHash, used: record.used };
    }
    return result;
  }

  return { requestReset, completeReset, readResets };
}
