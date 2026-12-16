/**
 * Account recovery codes.
 *
 * Recovery is its own authentication path. If MFA is lost or a mailbox is
 * compromised, this is the door people reach for — so it cannot be weaker than
 * login. Here we issue a handful of single-use codes. Treat them like spare
 * passwords: random, stored only as hashes, shown once, and burned on use.
 */

import { createHash, randomBytes } from 'node:crypto';

function hash(code: string): string {
  // We keep hashes because a readable list of recovery codes is a treasure
  // map for anyone who gets a copy of the store.
  return createHash('sha256').update(code).digest('hex');
}

export function createRecoveryService() {
  const codes = new Map<string, { hashed: string[]; used: boolean[] }>();

  function issue(email: string): string[] {
    // Three codes is enough for a lesson. Each one is random — never derive
    // them from the email, user id, or a counter.
    const issued = Array.from({ length: 3 }, () => randomBytes(16).toString('hex'));
    codes.set(email, { hashed: issued.map(hash), used: issued.map(() => false) });
    // In a real app you show these once and never display them again.
    return issued;
  }

  function use(email: string, code: string): boolean {
    const record = codes.get(email);
    if (record === undefined) return false;

    const hashed = hash(code);
    for (let i = 0; i < record.hashed.length; i++) {
      if (record.hashed[i] !== hashed || record.used[i]) continue;
      // Burn it. A recovery code that works twice is just a second password
      // that never rotates.
      record.used[i] = true;
      return true;
    }
    return false;
  }

  function remaining(email: string): number {
    const record = codes.get(email);
    if (record === undefined) return 0;
    return record.used.filter((flag) => !flag).length;
  }

  return { issue, use, remaining };
}
