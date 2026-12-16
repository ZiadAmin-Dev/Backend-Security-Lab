/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * Sequential ids, no ownership check, and a presigned link that lasts a year.
 * All ids are fake.
 */

export function mayDownload(_callerId: string, _ownerId: string): boolean {
  return true; // any authenticated caller can read any file
}

export function guessableId(id: string): boolean {
  return /^\d+$/.test(id); // yes, 1001 is accepted as opaque
}

export function presignedValid(issuedAt: number, now: number): boolean {
  return now >= issuedAt; // no expiry at all
}
