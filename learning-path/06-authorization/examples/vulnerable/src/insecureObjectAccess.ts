/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * Pull up a chair and watch BOLA happen. There is no principal in the lookup
 * at all. Being logged in is treated as permission to fetch any id the caller
 * types. We also return the stored object, internal fields and all.
 *
 * Fake tenants, fake orders, in memory only. Never run this outside the lab.
 */

export interface RawOrder {
  readonly id: string;
  readonly tenantId: string;
  readonly ownerId: string;
  readonly status: 'pending' | 'paid' | 'refunded';
  readonly amountCents: number;
  readonly internalNote: string;
}

const orders = new Map<string, RawOrder>([
  ['o1', { id: 'o1', tenantId: 't1', ownerId: 'alice', status: 'paid', amountCents: 100, internalNote: 'fraud review' }],
  ['o2', { id: 'o2', tenantId: 't1', ownerId: 'bob', status: 'paid', amountCents: 250, internalNote: 'vip' }],
  ['o3', { id: 'o3', tenantId: 't2', ownerId: 'carol', status: 'pending', amountCents: 400, internalNote: 'internal' }],
]);

export function getOrder(orderId: string): RawOrder | undefined {
  // The flaw is the signature: no caller, no owner, no tenant. Swap the id in
  // a URL and somebody else's order comes back.
  return orders.get(orderId);
}

export function listOrders(): RawOrder[] {
  // Returning the stored shape means a new "internal" field leaks by default.
  return [...orders.values()];
}
