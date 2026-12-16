/**
 * One application, two companies. The database query was fine.
 *
 * The cache key was `receipt:order-1` — no tenant in it — so company B read
 * company A's receipt. Then a worker without tenant context emailed it to the
 * wrong customer. Nobody "hacked" anything; the boundary simply fell off at
 * the second hop.
 *
 * So it has to survive all three hops: the query, the cache and the job.
 */

export interface TenantContext {
  readonly tenantId: string;
  readonly jobId?: string;
}

export interface TenantOrder {
  readonly id: string;
  readonly tenantId: string;
  readonly ownerId: string;
  readonly totalCents: number;
}

export function tenantKey(context: TenantContext, kind: string, id: string): string {
  // Array plus JSON keeps the pieces apart. A hand-built "tenant:kind:id"
  // string collides the moment a tenant id contains a colon. You do not want
  // to debug that at 2am.
  return JSON.stringify([context.tenantId, kind, id]);
}

export function createTenantCache() {
  const store = new Map<string, unknown>();

  function set(context: TenantContext, kind: string, id: string, value: unknown): void {
    store.set(tenantKey(context, kind, id), value);
  }

  function get(context: TenantContext, kind: string, id: string): unknown {
    // There is deliberately no method that accepts a raw key. One "just this
    // once" lookup without a tenant is how the whole wall comes down.
    return store.get(tenantKey(context, kind, id));
  }

  function keys(): string[] {
    // Tests and debugging only. Shows that tenant ids really are in the keys.
    return [...store.keys()];
  }

  return { set, get, keys };
}

export function createTenantOrderStore(orders: readonly TenantOrder[]) {
  function find(context: TenantContext, orderId: string): TenantOrder | null {
    // The tenant condition is part of the lookup. Not a check afterwards —
    // afterwards is too late, the row is already in your hands.
    return orders.find((order) => order.id === orderId && order.tenantId === context.tenantId) ?? null;
  }
  return { find };
}

export interface ReceiptJob {
  readonly jobId: string;
  readonly orderId: string;
  /** Must be carried over from the request that queued the job. */
  readonly tenantId?: string;
}

export function createReceiptDispatcher(
  store: ReturnType<typeof createTenantOrderStore>,
  cache: ReturnType<typeof createTenantCache>,
) {
  function dispatch(job: ReceiptJob): string {
    // No tenant? No lookup. Do not invent a default and do not search every
    // tenant "temporarily". A confused worker is worse than a stopped one.
    if (typeof job.tenantId !== 'string' || job.tenantId.length === 0) {
      throw new Error('Missing tenant context');
    }
    const context: TenantContext = { tenantId: job.tenantId, jobId: job.jobId };
    const order = store.find(context, job.orderId);
    if (order === undefined || order === null) throw new Error('Forbidden');
    cache.set(context, 'receipt', order.id, { totalCents: order.totalCents, status: 'queued' });
    return `queued:${job.tenantId}:${order.id}`;
  }
  return { dispatch };
}
