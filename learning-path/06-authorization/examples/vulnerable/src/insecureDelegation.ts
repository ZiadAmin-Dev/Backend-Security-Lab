/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * Your reporting service can read all orders. A customer asks for a list.
 * What could go wrong? Everything — if the service checks only its own badge
 * and never asks whether the caller had the right to those orders.
 *
 * That is a confused deputy. The header trick and the missing audit trail are
 * the two accomplices below. Lab only, fake data.
 */

const orders = new Map<string, { id: string; tenantId: string; totalCents: number }>([
  ['o1', { id: 'o1', tenantId: 't1', totalCents: 900 }],
  ['o2', { id: 'o2', tenantId: 't2', totalCents: 100 }],
]);

export function exportOrders(orderIds: readonly string[]): unknown[] {
  // No caller argument at all. The service reads with its own broad badge,
  // so another tenant's order comes back without anyone asking permission.
  return orderIds.map((id) => orders.get(id));
}

export function resolveCaller(headers: Readonly<Record<string, string>>): string {
  // Header says `x-user-id: admin`? Then you're admin. According to this
  // function, anyway — the attacker just types it.
  return headers['x-user-id'] ?? 'anonymous';
}

export function impersonate(headers: Readonly<Record<string, string>>): string {
  // No grant, no reason, no log. If this goes wrong, nobody can say who did it.
  return resolveCaller(headers);
}
