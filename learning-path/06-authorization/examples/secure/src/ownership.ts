/**
 * Here is the whole attack: `GET /api/orders/1234`. Change it to 1235.
 *
 * You are logged in, the request is well formed, and the server hands over
 * somebody else's order. Why? Because it looked up the id it was given and
 * asked nothing else. That is BOLA in one sentence.
 *
 * The fix below puts the ownership rule inside the lookup. There is no moment
 * where an unauthorised object is sitting in our hands. And what comes back is
 * a small view, never the stored record — that is a second, independent win.
 */

export interface Principal {
  readonly id: string;
  readonly tenantId: string;
  readonly roles: readonly string[];
}

export interface Order {
  readonly id: string;
  readonly tenantId: string;
  readonly ownerId: string;
  readonly status: 'pending' | 'paid' | 'refunded';
  readonly amountCents: number;
  readonly internalNote: string;
}

/** The only shape callers see: no tenant id, no owner id, no internal note. */
export interface OrderView {
  readonly id: string;
  readonly status: Order['status'];
  readonly amountCents: number;
}

export type OrderPolicy = (principal: Principal, order: Order) => boolean;

export function isOwner(principal: Principal, order: Order): boolean {
  return order.ownerId === principal.id;
}

export function isTenantAdmin(principal: Principal, order: Order): boolean {
  return principal.roles.includes('tenant-admin') && order.tenantId === principal.tenantId;
}

export function isGlobalAdmin(principal: Principal, _order: Order): boolean {
  // Cross-tenant power is a separate badge. Being an admin inside one tenant
  // does not quietly make you an admin everywhere.
  return principal.roles.includes('global-admin');
}

export function anyOf(...policies: readonly OrderPolicy[]): OrderPolicy {
  return (principal, order) => policies.some((policy) => policy(principal, order));
}

export function createOrderStore(seed: readonly Order[]) {
  // Keep the raw records locked in this closure. Export a plain `findById`
  // and you can bet some future handler will use it without the rule.
  const records = new Map(seed.map((order) => [order.id, order]));

  function viewOf(order: Order): OrderView {
    // Cherry-pick. Next month somebody adds a secret field to Order. With a
    // spread it leaks automatically. With this, it doesn't. No thanks.
    return { id: order.id, status: order.status, amountCents: order.amountCents };
  }

  function visibleTo(principal: Principal, order: Order): boolean {
    // Tenant wall first. A tenant admin is powerful, but only in their own
    // house. Let this slide and one admin becomes every tenant's admin.
    if (order.tenantId !== principal.tenantId && !isGlobalAdmin(principal, order)) return false;
    return defaultPolicy(principal, order);
  }

  const defaultPolicy: OrderPolicy = anyOf(isOwner, isTenantAdmin, isGlobalAdmin);

  function findVisible(principal: Principal, orderId: string): OrderView | null {
    const order = records.get(orderId);
    // Two flavours of "no", served identically. If they differ, your endpoint
    // becomes a free "does this id exist?" oracle. Attackers love those.
    if (order === undefined || !visibleTo(principal, order)) return null;
    return viewOf(order);
  }

  function listVisible(principal: Principal): OrderView[] {
    // Filter while selecting, not after. Build-the-list-then-prune means the
    // forbidden rows existed in memory — and one refactor will drop the prune.
    const result: OrderView[] = [];
    for (const order of records.values()) {
      if (visibleTo(principal, order)) result.push(viewOf(order));
    }
    return result;
  }

  function raw(principal: Principal, orderId: string): Order | null {
    // Internal use only, and still behind the wall. This is for handlers that
    // need to mutate an order — they still do not get to skip the boundary.
    const order = records.get(orderId);
    if (order === undefined || !visibleTo(principal, order)) return null;
    return order;
  }

  return { findVisible, listVisible, raw };
}
