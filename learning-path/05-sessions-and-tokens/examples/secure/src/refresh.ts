/**
 * Refresh token rotation and reuse detection.
 *
 * Here's the problem we're solving: access tokens expire quickly, so you need
 * a longer-lived refresh token — but a stolen refresh token is a long-lived
 * key to the account. Rotation means every use swaps the token for a new one.
 * Reuse detection means if an old one shows up again, we assume it was stolen
 * and kill the whole family. That is a blunt but useful trade-off.
 */

import { createHash, randomBytes } from 'node:crypto';

function hash(token: string): string {
  // Raw refresh tokens never sit in the store. A database leak should not
  // hand over usable credentials.
  return createHash('sha256').update(token).digest('hex');
}

export function createRefreshStore() {
  const families = new Map<string, { revoked: boolean }>();
  const tokens = new Map<string, { familyId: string; used: boolean }>();

  function issue(familyId: string): string {
    // One family per login. Every rotated token stays in that family so we
    // can revoke all descendants together.
    if (!families.has(familyId)) families.set(familyId, { revoked: false });
    const token = randomBytes(32).toString('hex');
    tokens.set(hash(token), { familyId, used: false });
    return token;
  }

  function rotate(token: string): string {
    const record = tokens.get(hash(token));
    if (record === undefined) throw new Error('Unknown refresh token');
    const family = families.get(record.familyId);
    if (family === undefined || family.revoked) throw new Error('Family revoked');

    // This is the alarm. If a token we already spent comes back, either the
    // client retried badly or an attacker is using a copy. We can't tell, so
    // we choose the safe failure: revoke everything in the family.
    if (record.used) {
      family.revoked = true;
      throw new Error('Refresh token reuse detected');
    }
    record.used = true;
    return issue(record.familyId);
  }

  function revokeFamily(familyId: string): void {
    // Use this on logout, password change, or suspicious-login detection.
    const family = families.get(familyId);
    if (family !== undefined) family.revoked = true;
  }

  function isFamilyRevoked(familyId: string): boolean {
    return families.get(familyId)?.revoked ?? false;
  }

  return { issue, rotate, revokeFamily, isFamilyRevoked };
}
