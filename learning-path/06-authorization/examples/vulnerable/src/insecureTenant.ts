/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * Cache key: `receipt:o1`. No tenant in it. Every company in the system shares
 * that shelf, so tenant B reads tenant A's receipt — no exploit chain, just a
 * lookup. Then a worker with no tenant id fetches the same key.
 *
 * Three boundary mistakes, one small file. Lab only.
 */

const cache = new Map<string, unknown>();

function key(kind: string, id: string): string {
  // No tenant component. Tenant B reads exactly what tenant A wrote.
  return `${kind}:${id}`;
}

export function cacheReceipt(_tenantId: string, orderId: string, value: unknown): void {
  // We accept the tenant id and throw it away. The caller does not even need
  // to lie about it — it was decoration all along.
  cache.set(key('receipt', orderId), value);
}

export function readReceipt(_tenantId: string, orderId: string): unknown {
  return cache.get(key('receipt', orderId));
}

export function processReceiptJob(job: { jobId: string; orderId: string }): unknown {
  // The worker never asks whose job this was. It just grabs the shared key.
  // "Temporarily" forgetting context has a way of becoming permanent.
  return readReceipt('unknown', job.orderId);
}

export function collide(aTenantId: string, bKind: string): string {
  // Watch this: `a:b` + `order` and `a` + `b:order` are the same string.
  // Delimiter-built keys are a collision waiting to happen.
  return `${aTenantId}:${bKind}:o1`;
}
