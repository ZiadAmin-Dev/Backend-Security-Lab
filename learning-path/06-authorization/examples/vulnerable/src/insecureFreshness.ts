/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * Two classic authorization races. A decision is cached and never invalidated,
 * so a revoked permission stays "allow" forever. Then check and use are split
 * by an await, so a change during that gap is never seen. No real service, no
 * real orders — fake data, lab only.
 */

export function createSloppyRefund(seed: Readonly<Record<string, readonly string[]>>) {
  const roles = new Map<string, Set<string>>(
    Object.entries(seed).map(([id, actions]) => [id, new Set(actions)]),
  );
  const decisions = new Map<string, boolean>();
  const orders = new Map<string, string>([['o1', 'paid']]);

  function can(principalId: string, action: string): boolean {
    const hit = decisions.get(principalId);
    if (hit !== undefined) return hit; // cached forever, never invalidated
    const allow = roles.get(principalId)?.has(action) ?? false;
    decisions.set(principalId, allow);
    return allow;
  }

  function revokeAll(principalId: string): void {
    // The permission is gone, but the cached decision is not. Nothing here
    // touches `decisions`.
    roles.set(principalId, new Set<string>());
  }

  async function refund(
    principalId: string,
    orderId: string,
    onGap?: () => void,
  ): Promise<string> {
    if (!can(principalId, 'order:refund')) throw new Error('Forbidden');
    await Promise.resolve(); // a real async call would sit here
    onGap?.();               // state can change during this gap
    // No re-check: we act on the old decision.
    orders.set(orderId, 'refunded');
    return 'refunded';
  }

  function statusOf(orderId: string): string | undefined {
    return orders.get(orderId);
  }

  return { can, revokeAll, refund, statusOf };
}
