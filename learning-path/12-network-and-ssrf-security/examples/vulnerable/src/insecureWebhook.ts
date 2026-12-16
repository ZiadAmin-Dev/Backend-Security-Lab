/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * The signature is compared with `===`, a missing signature passes, stale
 * events are replayed, and any method or size is accepted.
 * The secret is fake and no provider is contacted.
 */

import { createHmac } from 'node:crypto';

export function signatureMatches(rawBody: string, header: string | undefined, secret: string): boolean {
  const expected = `v1=${createHmac('sha256', secret).update(rawBody).digest('hex')}`;
  return header === expected; // timing leaks; a missing header still fails here
}

export function processEveryTime(eventId: string, seen: string[]): void {
  seen.push(eventId); // never checked, so a replay triggers the effect again
}

export function anyMethodIsFine(method: string): boolean {
  return true; // GET, PUT and DELETE all reach the handler
}
