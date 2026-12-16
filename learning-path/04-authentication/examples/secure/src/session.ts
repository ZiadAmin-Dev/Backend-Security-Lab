/**
 * Logout and session invalidation.
 *
 * Quick question: what actually happens when a user clicks "log out"? If the
 * answer is "the browser drops a cookie", the server may still accept a copy
 * of that token an attacker stole earlier. So logout has to invalidate the
 * token *on the server* too. Stage 05 goes deep on sessions; here we keep just
 * enough to teach that one habit.
 */

import { createHash, randomBytes } from 'node:crypto';

function hashToken(token: string): string {
  // Same idea as reset tokens: don't keep raw session identifiers lying
  // around in a store that might get read or logged.
  return createHash('sha256').update(token).digest('hex');
}

export function createSessionStore() {
  const sessions = new Map<string, { userId: string; revoked: boolean }>();

  function issue(userId: string): string {
    // High entropy, because a session id is a bearer credential. If you can
    // guess it, you are that user as far as the server is concerned.
    const token = randomBytes(24).toString('hex');
    sessions.set(hashToken(token), { userId, revoked: false });
    return token;
  }

  function resolve(token: string): string | null {
    const record = sessions.get(hashToken(token));
    // A revoked token must behave exactly like an unknown one. Don't return
    // "session expired" vs "not found" — that's just another oracle.
    return record !== undefined && !record.revoked ? record.userId : null;
  }

  function logout(token: string): void {
    const record = sessions.get(hashToken(token));
    // Notice we flip a flag instead of deleting. Keeping the tombstone means a
    // replayed token stays visibly invalid rather than becoming "new" again.
    if (record !== undefined) record.revoked = true;
  }

  function activeCount(): number {
    // Handy in tests: after logout, the count should drop without the token
    // somehow resurrecting itself.
    let count = 0;
    for (const record of sessions.values()) if (!record.revoked) count++;
    return count;
  }

  return { issue, resolve, logout, activeCount };
}
