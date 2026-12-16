/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * A privileged reporting service exports whatever ids it is given, trusts a
 * request header as identity, and impersonates without any record. This is
 * the confused deputy: the service's power is used on an unauthorized
 * caller's behalf.
 */

const orders = new Map<string, { id: string; tenantId: string; totalCents: number }>([
  ['o1', { id: 'o1', tenantId: 't1', totalCents: 900 }],
  ['o2', { id: 'o2', tenantId: 't2', totalCents: 100 }],
]);

export function exportOrders(orderIds: readonly string[]): unknown[] {
  // No caller is passed in. The service reads with its own broad permission.
  return orderIds.map((id) => orders.get(id));
}

export function resolveCaller(headers: Readonly<Record<string, string>>): string {
  // Attacker-controlled text becomes the identity. The caller just sets a header.
  return headers['x-user-id'] ?? 'anonymous';
}

export function impersonate(headers: Readonly<Record<string, string>>): string {
  // No grant, no reason, no audit entry. Anyone can claim to be anyone.
  return resolveCaller(headers);
}
