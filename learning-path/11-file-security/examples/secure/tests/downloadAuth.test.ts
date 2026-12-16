import { describe, expect, it } from 'vitest';
import { isOpaqueId, mayDownload, presignedUrlValid, type DownloadRequest } from '../src/downloadAuth.js';

const request: DownloadRequest = {
  storageId: 'a'.repeat(32),
  ownerId: 'alice',
  callerId: 'alice',
  callerRoles: ['customer'],
  tenantId: 't1',
  fileTenantId: 't1',
};

/** Uploading safely means nothing if anyone can download the result. */
describe('download authorization', () => {
  it('allows the owner and a separate admin grant', () => {
    expect(mayDownload(request)).toBe(true);
    expect(mayDownload({ ...request, callerRoles: ['admin'], callerId: 'root' })).toBe(true);
  });

  it('refuses another user and another tenant', () => {
    expect(mayDownload({ ...request, callerId: 'bob' })).toBe(false);
    expect(mayDownload({ ...request, fileTenantId: 't2' })).toBe(false);
  });

  it('refuses guessable ids and long-lived links', () => {
    expect(isOpaqueId('1001')).toBe(false);
    expect(isOpaqueId('a'.repeat(32))).toBe(true);
    expect(presignedUrlValid(1000, 1050, 60)).toBe(true);
    expect(presignedUrlValid(1000, 1100, 3600)).toBe(false);
    expect(presignedUrlValid(1000, 900, 60)).toBe(false);
  });
});
