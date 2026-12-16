/**
 * MFA enrollment and verification.
 *
 * Hang on — isn't MFA Stage 05? The curriculum puts MFA enrollment and
 * verification in Stage 04's secure implementation, so here is a deliberately
 * small version. It is a simplified time-based code built with Node's HMAC.
 * A real system should use a standard such as RFC 6238 (TOTP), a proper secret
 * store, and recovery codes; don't copy this shape into production.
 */

import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export function codeFor(secret: string, step: number): string {
  // Derive six digits from the secret and the current time window. Because
  // both sides compute it independently, no code has to sit in the database.
  // Exported so tests can compute the "user's" code without a phone app.
  const mac = createHmac('sha256', secret).update(String(step)).digest();
  return (mac.readUInt32BE(0) % 1_000_000).toString().padStart(6, '0');
}

function sameCode(a: string, b: string): boolean {
  // A plain `===` on a secret-dependent value leaks timing. Buffers with a
  // constant-time comparison are the boring, correct choice here.
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function createMfaService(
  now: () => number = Date.now,
  windowMs = 30_000,
) {
  const secrets = new Map<string, string>();
  const lastUsedStep = new Map<string, number>();

  function enroll(email: string): string {
    // The enrolment secret is a credential. In a real app it would be
    // encrypted at rest and shown once through a QR code. Here we just return
    // it so the test can compute a code.
    const secret = randomBytes(20).toString('hex');
    secrets.set(email, secret);
    return secret;
  }

  function verify(email: string, code: string): boolean {
    const secret = secrets.get(email);
    if (secret === undefined) return false;

    const step = Math.floor(now() / windowMs);
    // Accept the previous and next window to tolerate small clock drift.
    // The trade-off is a slightly wider replay window, which is why we also
    // remember the last step that succeeded.
    for (const candidate of [step - 1, step, step + 1]) {
      if (lastUsedStep.get(email) === candidate) return false;
      if (sameCode(codeFor(secret, candidate), code)) {
        lastUsedStep.set(email, candidate);
        return true;
      }
    }
    return false;
  }

  return { enroll, verify };
}
