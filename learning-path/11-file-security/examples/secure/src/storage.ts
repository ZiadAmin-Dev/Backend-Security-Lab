/**
 * Store uploads where a path mistake cannot become a web request.
 *
 * Best is a different host or object storage. Next best is outside the
 * webroot with least-privilege permissions. A public handler maps an opaque
 * id to a file; it never accepts a path from the caller. Temporary files are
 * tracked and removed on success, denial and error — leftover uploads are
 * both a storage leak and an execution risk if a parser later scans the dir.
 */

export interface StoragePolicy {
  readonly outsideWebroot: boolean;
  readonly publicDirectory: boolean;
  readonly worldWritable: boolean;
  readonly executable: boolean;
  readonly objectStorageKeyFromId: boolean;
}

export function storageIsSafe(policy: StoragePolicy): boolean {
  return (
    policy.outsideWebroot &&
    !policy.publicDirectory &&
    !policy.worldWritable &&
    !policy.executable &&
    policy.objectStorageKeyFromId
  );
}

export function tempFilesCleaned(created: readonly string[], removed: readonly string[]): boolean {
  // Every created temp path must appear in the cleanup list. No exceptions for
  // the failure path — that is where leftovers usually accumulate.
  return created.every((file) => removed.includes(file));
}

export function objectKey(tenantId: string, storageId: string): string {
  // A key, not a path. Both components are validated before use.
  if (!/^[a-z0-9-]{1,40}$/i.test(tenantId) || !/^[a-f0-9-]{36}$/.test(storageId)) {
    throw new Error('Invalid storage key');
  }
  return `${tenantId}/${storageId}`;
}
