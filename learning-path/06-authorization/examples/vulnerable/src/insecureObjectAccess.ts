/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * Want to see BOLA in six lines? Here you go.
 *
 * There is no "who" in this function at all. You send an id, you get the
 * order — any order. Change `o2` to `o3` and you are reading another tenant's
 * data. Fake orders, fake tenants, in memory only. Lab only.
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
  // The signature is the confession: id in, order out. No caller, no owner,
  // no tenant. Just swap the id and take whatever comes back. That's the bug.
  return orders.get(orderId);
}

export function listOrders(): RawOrder[] {
  // Return the stored object as-is. Every field added next month comes along
  // for free — including `internalNote`, which you can see right now.
  return [...orders.values()];
}
