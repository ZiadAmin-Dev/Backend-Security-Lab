import { describe, expect, it } from 'vitest';
import { acceptUpload, download, type UploadRequest } from '../src/secureUploadService.js';

const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x01]);
const request = (overrides: Partial<UploadRequest> = {}): UploadRequest => ({
  filename: 'photo.png', declaredType: 'image/png', bytes: pngBytes,
  ownerId: 'alice', tenantId: 't1', ...overrides,
});

/** Every request is one a browser might actually send. No real files exist. */
describe('Stage 11 challenge solution', () => {
  it('accepts a genuine image with a server-generated id', () => {
    const result = acceptUpload(request());
    expect(result.status).toBe(200);
    expect(result.storageId).toMatch(/^[a-f0-9-]{36}$/);
    expect(result.detectedType).toBe('png');
  });

  it('refuses hostile names, sizes and declared types', () => {
    expect(acceptUpload(request({ filename: '../../etc/passwd.png' })).status).toBe(400);
    expect(acceptUpload(request({ filename: 'photo.jpg.php' })).status).toBe(400);
    expect(acceptUpload(request({ bytes: new Uint8Array(1_000_001) })).status).toBe(413);
    expect(acceptUpload(request({ declaredType: 'text/html' })).status).toBe(415);
  });

  it('refuses content that does not match its signature', () => {
    expect(acceptUpload(request({ bytes: new Uint8Array([1, 2, 3]) })).status).toBe(400);
  });

  it('refuses another user and another tenant on download', () => {
    const id = acceptUpload(request()).storageId ?? '';
    const base = { storageId: id, ownerId: 'alice', tenantId: 't1', fileTenantId: 't1', callerId: 'alice' };
    expect(download({ ...base, callerRoles: ['customer'] }).status).toBe(200);
    expect(download({ ...base, callerId: 'bob', callerRoles: ['customer'] }).status).toBe(404);
    expect(download({ ...base, fileTenantId: 't2', callerRoles: ['customer'] }).status).toBe(404);
    expect(download({ ...base, storageId: '1001', callerRoles: ['customer'] }).status).toBe(404);
  });

  it('delivers as an attachment with a safe type', () => {
    const id = acceptUpload(request()).storageId ?? '';
    const response = download({
      storageId: id, ownerId: 'alice', tenantId: 't1', fileTenantId: 't1',
      callerId: 'alice', callerRoles: ['customer'],
    });
    expect(response.headers?.['Content-Disposition']).toContain('attachment');
    expect(response.headers?.['Content-Type']).toBe('image/png');
    expect(response.headers?.['X-Content-Type-Options']).toBe('nosniff');
  });
});
