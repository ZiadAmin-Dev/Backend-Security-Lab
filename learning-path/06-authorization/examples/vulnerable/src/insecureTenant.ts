/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * Three boundary mistakes live here: a cache key with no tenant in it, a
 * delimiter-separated key that can collide, and a background job that does
 * not carry tenant context at all. One application, many tenants, no walls.
 */

const cache = new Map<string, unknown>();

function key(kind: string, id: string): string {
  // No tenant component. Tenant B reads exactly what tenant A wrote.
  return `${kind}:${id}`;
}

export function cacheReceipt(_tenantId: string, orderId: string, value: unknown): void {
  cache.set(key('receipt', orderId), value);
}

export function readReceipt(_tenantId: string, orderId: string): unknown {
  return cache.get(key('receipt', orderId));
}

export function processReceiptJob(job: { jobId: string; orderId: string }): unknown {
  // The worker never asks which tenant created the job. It just fetches the
  // shared key — a classic cross-tenant leak.
  return readReceipt('unknown', job.orderId);
}

export function collide(aTenantId: string, bKind: string): string {
  // Helper for the test: shows why "tenant:kind:id" strings are ambiguous.
  return `${aTenantId}:${bKind}:o1`;
}
