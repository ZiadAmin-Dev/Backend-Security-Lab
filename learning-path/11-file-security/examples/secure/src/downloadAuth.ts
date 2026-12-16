/**
 * Uploading safely is only half the job. Every download is an access decision.
 *
 * A stored id must be opaque, and the lookup must ask whether this caller may
 * read this file. Public storage is a separate, explicit decision. A presigned
 * URL grants temporary access to one object; a long lifetime or a guessable
 * id turns it into a permanent public link.
 */

export interface DownloadRequest {
  readonly storageId: string;
  readonly ownerId: string;
  readonly callerId: string;
  readonly callerRoles: readonly string[];
  readonly tenantId: string;
  readonly fileTenantId: string;
}

export function mayDownload(request: DownloadRequest): boolean {
  // Tenant wall first, then ownership. An admin is a separate explicit grant.
  if (request.tenantId !== request.fileTenantId) return false;
  return request.callerId === request.ownerId || request.callerRoles.includes('admin');
}

export function isOpaqueId(id: string): boolean {
  // Sequential or original filenames are guessable and enable enumeration.
  return /^[a-f0-9]{32}$/.test(id) || /^[a-f0-9-]{36}$/.test(id);
}

export function presignedUrlValid(issuedAt: number, now: number, ttlSeconds: number): boolean {
  // Short-lived by default. Reject the future and the expired; do not rely on
  // the client's clock or a url that can be replayed indefinitely.
  return ttlSeconds > 0 && ttlSeconds <= 300 && now >= issuedAt && now - issuedAt <= ttlSeconds;
}
