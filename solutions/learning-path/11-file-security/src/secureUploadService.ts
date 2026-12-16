/**
 * Challenge solution — a repaired upload and download service.
 *
 * The client supplies a name, a declared type and bytes. Nothing from the
 * client becomes a storage path or a delivery type. Content decides what the
 * file is, the server decides where it lives, and every download asks about
 * ownership again. All bytes and names here are synthetic.
 */

import { randomUUID } from 'node:crypto';

const ALLOWED = new Set(['png', 'jpg', 'pdf']);
const MAX_BYTES = 1_000_000;
const SIGNATURES: Readonly<Record<string, readonly number[]>> = {
  png: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
  jpg: [0xff, 0xd8, 0xff],
  pdf: [0x25, 0x50, 0x44, 0x46, 0x2d],
};
const MIME: Readonly<Record<string, string>> = { png: 'image/png', jpg: 'image/jpeg', pdf: 'application/pdf' };

export interface UploadRequest {
  readonly filename: string;
  readonly declaredType: string;
  readonly bytes: Uint8Array;
  readonly ownerId: string;
  readonly tenantId: string;
}

export interface UploadResult {
  readonly status: number;
  readonly storageId?: string;
  readonly detectedType?: string;
}

function detect(bytes: Uint8Array): string | null {
  for (const [type, signature] of Object.entries(SIGNATURES)) {
    if (signature.every((byte, index) => bytes[index] === byte)) return type;
  }
  return null;
}

function safeName(filename: string): boolean {
  if (filename.length === 0 || filename.length > 120) return false;
  if (/[\u0000-\u001f/\\:\r\n]/.test(filename)) return false;
  const parts = filename.toLowerCase().split('.');
  return parts.length === 2 && ALLOWED.has(parts[1] ?? '');
}

export function acceptUpload(request: UploadRequest): UploadResult {
  if (!safeName(request.filename)) return { status: 400 };
  if (request.bytes.length === 0 || request.bytes.length > MAX_BYTES) return { status: 413 };
  const detected = detect(request.bytes);
  if (detected === null) return { status: 400 };
  // The declared type is a convenience check, never the security decision.
  if (request.declaredType !== MIME[detected]) return { status: 415 };
  if (detected === 'pdf') {
    const text = Buffer.from(request.bytes).toString('utf8');
    if (/\/JavaScript|\/Launch|\/EmbeddedFile/i.test(text)) return { status: 400 };
  }
  // The server chooses the id. No client text reaches a path or a key.
  return { status: 200, storageId: randomUUID(), detectedType: detected };
}

export interface DownloadRequest {
  readonly storageId: string;
  readonly callerId: string;
  readonly ownerId: string;
  readonly callerRoles: readonly string[];
  readonly fileTenantId: string;
  readonly tenantId: string;
}

export function download(request: DownloadRequest): {
  status: number;
  headers?: Record<string, string>;
} {
  if (!/^[a-f0-9-]{36}$/.test(request.storageId)) return { status: 404 };
  if (request.tenantId !== request.fileTenantId) return { status: 404 };
  if (request.callerId !== request.ownerId && !request.callerRoles.includes('admin')) {
    return { status: 404 };
  }
  const detected = 'png'; // in production: read the record's inspected type
  return {
    status: 200,
    headers: {
      'Content-Type': MIME[detected] ?? 'application/octet-stream',
      'Content-Disposition': 'attachment; filename="download"',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'private, no-store',
    },
  };
}
