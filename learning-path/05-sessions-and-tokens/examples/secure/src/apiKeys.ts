/**
 * API keys for service-to-service credentials.
 *
 * Think of an API key as a password for a program, not a person. That means
 * it needs the same respect: high entropy, a hash at rest, narrow scopes,
 * rotation, revocation, and a usage limit. Unlike a user password, it often
 * lives in config — so exposure in URLs, logs and repositories is the big
 * risk here.
 */

import { createHash, randomBytes } from 'node:crypto';

function hashKey(key: string): string {
  return createHash('sha256').update(key).digest('hex');
}

interface KeyRecord {
  readonly prefix: string;
  readonly scopes: readonly string[];
  readonly usageLimit: number;
  usage: number;
  revoked: boolean;
}

export function createApiKeyService() {
  // A display prefix helps operators recognise a key without storing the
  // whole secret. Never use the prefix as an identifier on its own.
  const keys = new Map<string, KeyRecord>();

  function issue(scopes: readonly string[], usageLimit = 1000): string {
    const raw = `lab_${randomBytes(24).toString('hex')}`;
    keys.set(hashKey(raw), {
      prefix: raw.slice(0, 8),
      scopes: [...scopes],
      usageLimit,
      usage: 0,
      revoked: false,
    });
    return raw;
  }

  function verify(raw: string, requiredScope: string): boolean {
    const record = keys.get(hashKey(raw));
    if (record === undefined || record.revoked) return false;
    if (!record.scopes.includes(requiredScope)) return false;
    if (record.usage >= record.usageLimit) return false;
    // Usage limits blunt both accidents and abuse. A key that can call an
    // endpoint forever is a very attractive thing to steal.
    record.usage++;
    return true;
  }

  function revoke(raw: string): void {
    const record = keys.get(hashKey(raw));
    // Tombstone it. We keep enough to know it was revoked, but never the raw
    // key itself.
    if (record !== undefined) record.revoked = true;
  }

  function rotate(raw: string): string {
    const old = keys.get(hashKey(raw));
    if (old === undefined) throw new Error('Unknown key');
    revoke(raw);
    // Rotation preserves scope and limit but issues a new secret. Services
    // must update their config; that operational cost is the point.
    return issue(old.scopes, old.usageLimit);
  }

  function describe(raw: string): { prefix: string; usage: number } | null {
    const record = keys.get(hashKey(raw));
    return record === undefined
      ? null
      : { prefix: record.prefix, usage: record.usage };
  }

  return { issue, verify, revoke, rotate, describe };
}
