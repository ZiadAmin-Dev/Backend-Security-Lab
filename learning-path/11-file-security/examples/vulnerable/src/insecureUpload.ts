/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * Trust the browser's Content-Type, keep the caller's filename, use it as a
 * path, and accept any size. All values are synthetic strings.
 */

export interface Upload {
  filename: string;
  declaredType: string;
  bytes: number;
}

export function store(upload: Upload): string {
  // No extension allowlist, no magic bytes, no size cap. `../../app/config`
  // becomes the storage path, and `.html` can execute in the app's origin.
  return `write to /srv/uploads/${upload.filename} as ${upload.declaredType}`;
}

export function acceptsAnySize(bytes: number): boolean {
  return bytes > 0; // a gigabyte is as welcome as a kilobyte
}
