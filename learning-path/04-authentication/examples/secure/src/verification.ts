/**
 * Email verification.
 *
 * Think about what verification is for: proving the person who registered
 * controls the mailbox they claimed. The token is temporary proof, so it gets
 * the same treatment as a reset token — random, hashed in storage, expiring,
 * and good once. We don't send email here; the "token" is handed back so the
 * local exercise can finish.
 */

import { createHash, randomBytes } from 'node:crypto';

interface PendingVerification {
  readonly tokenHash: string;
  readonly expiresAt: number;
  used: boolean;
}

export function createVerificationService(now: () => number = Date.now) {
  const pending = new Map<string, PendingVerification>();

  function request(email: string): string {
    // Never build a token from the email address. Anyone who knows the recipe
    // could verify somebody else's account.
    const token = randomBytes(24).toString('hex');
    pending.set(email, {
      tokenHash: createHash('sha256').update(token).digest('hex'),
      expiresAt: now() + 10 * 60 * 1000,
      used: false,
    });
    return token;
  }

  function confirm(email: string, token: string): boolean {
    const record = pending.get(email);
    if (record === undefined || record.used) return false;
    if (now() > record.expiresAt) return false;

    const supplied = createHash('sha256').update(token).digest('hex');
    // We don't hand the stored token back to compare it; we compare hashes.
    if (supplied !== record.tokenHash) return false;
    record.used = true;
    return true;
  }

  return { request, confirm };
}
