/**
 * Tenant isolation in three places: a query, a cache key and a job.
 *
 * A multi-tenant system is one application serving several organisations. The
 * rule is simple to say and easy to break: every read, every cache entry and
 * every background job carries the tenant boundary with it. If any one of
 * those loses the context, data crosses the line.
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
  // JSON.stringify keeps each component separate. A hand-built "a:b:c" key
  // collides when a tenant id or id happens to contain the separator.
  return JSON.stringify([context.tenantId, kind, id]);
}

export function createTenantCache() {
  const store = new Map<string, unknown>();

  function set(context: TenantContext, kind: string, id: string, value: unknown): void {
    store.set(tenantKey(context, kind, id), value);
  }

  function get(context: TenantContext, kind: string, id: string): unknown {
    // There is deliberately no way to pass a raw key. Callers must supply a
    // tenant context, so "just one more lookup" cannot skip the boundary.
    return store.get(tenantKey(context, kind, id));
  }

  function keys(): string[] {
    // For tests and debugging only: reveals that tenant ids are really in the keys.
    return [...store.keys()];
  }

  return { set, get, keys };
}

export function createTenantOrderStore(orders: readonly TenantOrder[]) {
  function find(context: TenantContext, orderId: string): TenantOrder | null {
    // The tenant condition is part of the lookup, not a check afterwards.
    return orders.find((order) => order.id === orderId && order.tenantId === context.tenantId) ?? null;
  }
  return { find };
}

export interface ReceiptJob {
  readonly jobId: string;
  readonly orderId: string;
  /** Must be propagated from the request that queued the job. */
  readonly tenantId?: string;
}

export function createReceiptDispatcher(
  store: ReturnType<typeof createTenantOrderStore>,
  cache: ReturnType<typeof createTenantCache>,
) {
  function dispatch(job: ReceiptJob): string {
    // Fail closed. A worker without tenant context must not fall back to
    // "look in every tenant" or to a made-up default tenant.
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
