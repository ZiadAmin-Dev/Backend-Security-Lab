/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * A string blocklist for `localhost` and `127.0.0.1` is not an address check,
 * and the lookup is repeated at connect time. DNS rebinding wins.
 * Resolver answers here are supplied by the test; no real DNS is used.
 */

const BLOCKED_STRINGS = ['localhost', '127.0.0.1'];

export function looksSafe(host: string): boolean {
  return !BLOCKED_STRINGS.includes(host.toLowerCase());
}

export function connectWithAnotherLookup(host: string, firstAnswer: string, secondAnswer: string): string {
  // Check one answer, connect to another. That is the whole rebinding trick.
  if (!looksSafe(host) || firstAnswer === '127.0.0.1') throw new Error('blocked');
  return `connected to ${secondAnswer}`;
}
