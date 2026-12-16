/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * Any scan result counts as clean, there is no engine identity, and stale
 * signatures are never questioned. Fake results only.
 */

export interface Result {
  status: 'clean' | 'infected' | 'unknown';
  engine: string;
  signatureAgeSeconds: number;
}

export function accept(result: Result): boolean {
  return true; // "unknown" from an empty engine is as good as "clean"
}
