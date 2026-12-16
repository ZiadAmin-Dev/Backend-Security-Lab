/**
 * A user-supplied name must never become a storage path.
 *
 * The reliable design uses a server-generated identifier and maps it to a
 * fixed path. When a path component is unavoidable, resolve the whole path,
 * then check that the result is still inside the base directory. Do not try
 * to strip `../` — filters miss backslashes, double encoding, absolute paths
 * and symlinks. Use the path you checked, not a rebuilt one.
 *
 * Windows adds traps: both separators, drive letters, UNC paths, reserved
 * device names and NTFS alternate data streams with `:`.
 */

import path from 'node:path';

export function containedPath(base: string, userPath: string): string {
  const root = path.resolve(base);
  const target = path.resolve(root, userPath);
  // path.relative compares components. A string prefix check would let
  // `/srv/uploads-old` pass a test for `/srv/uploads`.
  const relative = path.relative(root, target);
  if (relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
    throw new Error('Path escapes base directory');
  }
  return target; // the same resolved value, not a new path from the input
}

export function hasWindowsTrap(name: string): boolean {
  if (/[\\/]/.test(name) || name.includes(':')) return true;
  if (name.endsWith('.') || name.endsWith(' ')) return true;
  if (name.startsWith('\\\\')) return true; // device and extended-length paths
  const stem = name.split('.')[0] ?? '';
  return ['CON', 'NUL', 'COM1', 'LPT1', 'AUX', 'PRN'].includes(stem.toUpperCase());
}

export function mappedPath(base: string, storageId: string): string {
  // Preferred: the caller sends an id, the server owns the mapping entirely.
  if (!/^[a-f0-9-]{36}$/.test(storageId)) throw new Error('Invalid storage id');
  return path.join(path.resolve(base), storageId);
}
