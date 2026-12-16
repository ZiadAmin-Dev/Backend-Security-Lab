/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * Two ways to check authorization and still get owned:
 *
 * 1. Cache a "yes", revoke the permission, never invalidate. The yes lives on.
 * 2. Check, await, act. The role changes during the await. You never look again.
 *
 * No real service, no real orders. Fake data, lab only.
 */

export function createSloppyRefund(seed: Readonly<Record<string, readonly string[]>>) {
  const roles = new Map<string, Set<string>>(
    Object.entries(seed).map(([id, actions]) => [id, new Set(actions)]),
  );
  const decisions = new Map<string, boolean>();
  const orders = new Map<string, string>([['o1', 'paid']]);

  function can(principalId: string, action: string): boolean {
    const hit = decisions.get(principalId);
    // Once we say yes, we keep saying yes. Revocation? Not in this file.
    if (hit !== undefined) return hit;
    const allow = roles.get(principalId)?.has(action) ?? false;
    decisions.set(principalId, allow);
    return allow;
  }

  function revokeAll(principalId: string): void {
    // We clear the permission table. The cached decision never got the memo.
    roles.set(principalId, new Set<string>());
  }

  async function refund(
    principalId: string,
    orderId: string,
    onGap?: () => void,
  ): Promise<string> {
    if (!can(principalId, 'order:refund')) throw new Error('Forbidden');
    await Promise.resolve(); // a real async call would sit right here
    onGap?.();               // and the world changes during this gap
    // No re-check. We act on the old yes as if nothing happened.
    orders.set(orderId, 'refunded');
    return 'refunded';
  }

  function statusOf(orderId: string): string | undefined {
    return orders.get(orderId);
  }

  return { can, revokeAll, refund, statusOf };
}
