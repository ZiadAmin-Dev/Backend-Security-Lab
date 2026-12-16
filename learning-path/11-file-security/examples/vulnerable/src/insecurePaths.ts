/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * Strip one `../` and join the rest to the base. A single removal leaves the
 * second traversal behind, and an absolute path discards the base entirely.
 * No file system is touched.
 */

import path from 'node:path';

export function joinedPath(base: string, userPath: string): string {
  const softened = userPath.replace('../', ''); // only the first occurrence
  // path.resolve drops the base when userPath starts with '/'.
  return path.resolve(base, softened);
}
