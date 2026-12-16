/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * Pull up a chair and watch how session fixation works. We let the caller tell
 * us which session id to use. An attacker can plant that id in a victim's
 * browser, wait for the victim to log in, and then use the same id themselves.
 * Nothing here is real — fake users, fake ids, in-memory only.
 */

const sessions = new Map<string, string>();

export function startSession(sessionId: string, userId: string): string {
  // The flaw is right here: `sessionId` came from the caller. A secure version
  // throws this away and issues a fresh one at login.
  sessions.set(sessionId, userId);
  return sessionId;
}

export function currentUser(sessionId: string): string | null {
  // No expiry, no absolute lifetime, no revoked flag. Once this id exists it
  // works until the process restarts. That is a very long-lived credential.
  return sessions.get(sessionId) ?? null;
}

export function logout(sessionId: string): void {
  // Deleting the entry only helps if the attacker doesn't have a copy. Even
  // then, there is no tombstone, so a replayed id looks brand new again.
  sessions.delete(sessionId);
}

export function sessionCount(): number {
  return sessions.size;
}
