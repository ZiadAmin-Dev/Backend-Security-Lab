/**
 * Server-side session lifecycle.
 *
 * Pull up a chair. A session id is a bearer credential: whoever holds it is
 * that user as far as we're concerned. So our job here is to make it hard to
 * steal, hard to reuse, and quick to kill. Stage 04 had a tiny logout store;
 * this is the fuller lifecycle the curriculum asks for.
 *
 * Everything is in memory and every value is fake. A real service would use a
 * shared store (Stage 19), but the security decisions are the same.
 */

import { createHash, randomBytes } from 'node:crypto';

function hashId(id: string): string {
  // Store hashes, not the raw session identifiers. If this map leaks, the
  // attacker gets values they cannot replay at the application.
  return createHash('sha256').update(id).digest('hex');
}

interface SessionRecord {
  readonly userId: string;
  readonly createdAt: number;
  lastSeenAt: number;
  revoked: boolean;
}

export interface SessionOptions {
  readonly idleMs?: number;
  readonly absoluteMs?: number;
}

export function createSessionManager(options: SessionOptions = {}) {
  // Idle expiry stops an abandoned browser from staying logged in forever.
  const idleMs = options.idleMs ?? 15 * 60 * 1000;
  // Absolute expiry caps a session even if someone keeps it active. Without
  // this, a stolen token could be refreshed forever.
  const absoluteMs = options.absoluteMs ?? 8 * 60 * 60 * 1000;
  const sessions = new Map<string, SessionRecord>();

  function issue(userId: string, now = Date.now()): string {
    // High entropy. A UUID is unique but not necessarily a secret; a session
    // id needs to be unguessable, not just unlikely to collide.
    const id = randomBytes(32).toString('hex');
    sessions.set(hashId(id), { userId, createdAt: now, lastSeenAt: now, revoked: false });
    return id;
  }

  function rotateOnLogin(oldId: string | undefined, userId: string, now = Date.now()): string {
    // Session fixation: if an attacker plants a session id in the victim's
    // browser before login, the victim keeps using *that* id. We fix it by
    // issuing a brand new id at the moment of authentication.
    if (oldId !== undefined) revoke(oldId);
    return issue(userId, now);
  }

  function resolve(id: string, now = Date.now()): string | null {
    const record = sessions.get(hashId(id));
    if (record === undefined || record.revoked) return null;

    // Two different clocks. Idle time measures inactivity; absolute time
    // measures total age. Both matter for different attacks.
    if (now - record.lastSeenAt > idleMs) return null;
    if (now - record.createdAt > absoluteMs) return null;

    record.lastSeenAt = now;
    return record.userId;
  }

  function rotate(id: string, now = Date.now()): string | null {
    // Periodic rotation limits the value of a stolen token: once the real
    // user rotates, the old value is dead. Resolve first so an expired or
    // revoked token cannot mint a fresh one.
    const userId = resolve(id, now);
    if (userId === null) return null;
    revoke(id);
    return issue(userId, now);
  }

  function revoke(id: string): void {
    const record = sessions.get(hashId(id));
    // Tombstone rather than delete. A revoked id then looks exactly like an
    // unknown one to `resolve`, with no hint about what happened.
    if (record !== undefined) record.revoked = true;
  }

  function revokeAllForUser(userId: string): void {
    // Use this after a password change, MFA reset, or privilege change.
    // Otherwise old sessions keep the old authority — a classic stale-access
    // bug that authorization tests in Stage 06 will catch.
    for (const record of sessions.values()) {
      if (record.userId === userId) record.revoked = true;
    }
  }

  function activeCount(userId?: string): number {
    // Test/monitoring helper. Count only live sessions, not tombstones.
    let count = 0;
    for (const record of sessions.values()) {
      if (record.revoked) continue;
      if (userId !== undefined && record.userId !== userId) continue;
      count++;
    }
    return count;
  }

  return { issue, rotateOnLogin, resolve, rotate, revoke, revokeAllForUser, activeCount };
}
