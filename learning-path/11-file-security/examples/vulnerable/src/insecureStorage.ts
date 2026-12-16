/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * Uploads land in the public webroot under their original names, writable by
 * everyone, and temporary files are never cleaned. No real files are created.
 */

export const POLICY = {
  outsideWebroot: false,
  publicDirectory: true,
  worldWritable: true,
  executable: true,
  objectStorageKeyFromId: false,
};

export function cleanup(created: readonly string[], removed: readonly string[]): boolean {
  // Error paths leave temp files behind; a later job may process them.
  return removed.length === 0;
}
