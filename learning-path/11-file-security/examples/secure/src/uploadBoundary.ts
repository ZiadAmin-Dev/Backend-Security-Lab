/**
 * The upload boundary decides what is allowed into the system at all.
 *
 * The browser's `Content-Type` is a claim from the client — trivial to spoof.
 * A filename is a claim too. We keep a short allowlist of business-needed
 * extensions, check the decoded name for traversal and Windows tricks, cap
 * the size, and throw the name away. The stored name is generated here and
 * cannot be influenced by the caller.
 *
 * These checks are a first pass, not content validation. See contentInspection.ts.
 */

import { randomUUID } from 'node:crypto';

const ALLOWED_EXTENSIONS = new Set(['png', 'jpg', 'pdf']);
const MAX_FILENAME_LENGTH = 120;

export function extensionOf(filename: string): string {
  // Check after decoding. `.jpg.php` ends in php, not jpg — a generic regex
  // looking for `.jpg` would be fooled.
  const normalized = filename.toLowerCase();
  const dot = normalized.lastIndexOf('.');
  return dot < 0 ? '' : normalized.slice(dot + 1);
}

export function isSafeFilename(filename: string): boolean {
  if (filename.length === 0 || filename.length > MAX_FILENAME_LENGTH) return false;
  if (/[\u0000-\u001f/\\:\r\n]/.test(filename)) return false; // separators, NUL, colon, controls
  if (filename.startsWith('.') || filename.endsWith('.') || filename.endsWith(' ')) return false;
  const parts = filename.split('.');
  if (parts.length !== 2) return false; // no double extensions
  return ALLOWED_EXTENSIONS.has(extensionOf(filename));
}

export function storageNameFor(filename: string): string {
  // The server chooses the name. An attacker cannot guess a path, traverse,
  // overwrite another user's file or exploit a Windows 8.3 short-name alias.
  if (!isSafeFilename(filename)) throw new Error('Invalid filename');
  return `${randomUUID()}.${extensionOf(filename)}`;
}

export function withinSizeLimit(bytes: number, maxBytes: number): boolean {
  // Enforce at the boundary, before parsing or extracting anything.
  return bytes > 0 && bytes <= maxBytes;
}

export function declaredTypeMatches(declared: string | undefined, detected: string): boolean {
  // A useful quick check against accidental mismatches, never a security decision.
  return declared === `image/${detected}` || declared === `application/${detected}`;
}
