/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * A gateway check treated as full authorization, an object fetched by id
 * alone, and a 403 that reveals which ids exist. Fake users and orders only.
 */

const orders = new Map<string, { id: string; ownerId: string; status: string }>([
  ['o1', { id: 'o1', ownerId: 'alice', status: 'paid' }],
]);

export function gatewayOnly(authenticated: boolean): boolean {
  // Passes every authenticated user, including for somebody else's order.
  return authenticated;
}

export function getOrder(orderId: string, _callerId: string): { id: string; ownerId: string; status: string } | null {
  return orders.get(orderId) ?? null;
}

export function denialFor(orderId: string): number {
  // 403 for an existing object, 404 for a missing one: an existence oracle.
  return orders.has(orderId) ? 403 : 404;
}
