/**
 * Object-level authorization (BOLA / IDOR) for a fake orders API.
 *
 * The mistake we are fixing: a caller sends an order id, and the server looks
 * it up as if being authenticated were the same as being entitled. It is not.
 * The ownership rule belongs in the query itself, so there is no moment where
 * an unauthorised object exists in our hands.
 *
 * Notice what comes back: a small view, never the stored object. That is also
 * a property-level decision (see fieldAuthz.ts). Defence in depth, not luck.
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
  // Cross-tenant power is separate and explicit. It is not inherited from
  // being an admin inside one tenant.
  return principal.roles.includes('global-admin');
}

export function anyOf(...policies: readonly OrderPolicy[]): OrderPolicy {
  return (principal, order) => policies.some((policy) => policy(principal, order));
}

export function createOrderStore(seed: readonly Order[]) {
  // Keep the raw records private to this closure. If we exported a plain
  // `findById`, some other handler would forget the ownership rule.
  const records = new Map(seed.map((order) => [order.id, order]));

  function viewOf(order: Order): OrderView {
    // Cherry-pick fields instead of spreading the whole object. A new secret
    // field added later will not leak automatically.
    return { id: order.id, status: order.status, amountCents: order.amountCents };
  }

  function visibleTo(principal: Principal, order: Order): boolean {
    // Tenant boundary first. Even a role check must not let a tenant-admin
    // from one tenant read another tenant's data.
    if (order.tenantId !== principal.tenantId && !isGlobalAdmin(principal, order)) return false;
    return defaultPolicy(principal, order);
  }

  const defaultPolicy: OrderPolicy = anyOf(isOwner, isTenantAdmin, isGlobalAdmin);

  function findVisible(principal: Principal, orderId: string): OrderView | null {
    const order = records.get(orderId);
    // Not found and not allowed are deliberately the same answer. If they
    // differed, an attacker could enumerate which ids exist.
    if (order === undefined || !visibleTo(principal, order)) return null;
    return viewOf(order);
  }

  function listVisible(principal: Principal): OrderView[] {
    // Scoped query: the filter runs *while* selecting, not after the list is
    // built. This is the data-layer version of the same rule.
    const result: OrderView[] = [];
    for (const order of records.values()) {
      if (visibleTo(principal, order)) result.push(viewOf(order));
    }
    return result;
  }

  function raw(principal: Principal, orderId: string): Order | null {
    // Internal use only: still scoped, still no cross-tenant escape. Handlers
    // that need to mutate an order call this and then re-check the action.
    const order = records.get(orderId);
    if (order === undefined || !visibleTo(principal, order)) return null;
    return order;
  }

  return { findVisible, listVisible, raw };
}
