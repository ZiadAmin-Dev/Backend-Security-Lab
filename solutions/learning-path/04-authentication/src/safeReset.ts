/**
 * Complete solution for the Stage 04 challenge exercise.
 *
 * Replaces a predictable, non-expiring reset flow with random single-use
 * tokens stored as hashes, generic responses, and explicit expiry.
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
  return createHash('sha256').update(token).digest('hex');
}

export function createResetService(options: ResetOptions = {}) {
  const ttlMs = options.ttlMs ?? 60 * 60 * 1000;
  const now = options.now ?? Date.now;
  const accounts = new Set(['user@example.test', 'admin@example.test']);
  const resets = new Map<string, ResetRecord>();

  function requestReset(email: string): { ok: true; token?: string } {
    // The same response for every email avoids account enumeration.
    if (!accounts.has(email)) return { ok: true };

    const token = randomBytes(24).toString('hex');
    resets.set(email, {
      tokenHash: hashToken(token),
      expiresAt: now() + ttlMs,
      used: false,
    });
    // Returned only for the local exercise; real systems email the token.
    return { ok: true, token };
  }

  function completeReset(email: string, token: string): { ok: boolean } {
    const record = resets.get(email);
    if (record === undefined || record.used) return { ok: false };
    if (now() > record.expiresAt) return { ok: false };
    if (hashToken(token) !== record.tokenHash) return { ok: false };
    record.used = true;
    return { ok: true };
  }

  function readResets(): Record<string, { tokenHash: string; used: boolean }> {
    const result: Record<string, { tokenHash: string; used: boolean }> = {};
    for (const [email, record] of resets) {
      result[email] = { tokenHash: record.tokenHash, used: record.used };
    }
    return result;
  }

  return { requestReset, completeReset, readResets };
}
