/**
 * Stale permissions and check/use races.
 *
 * Two ways authorization goes wrong without any bad intention:
 *
 * 1. We cache a decision to save work, then revoke the permission and forget
 *    to invalidate. The old "allow" keeps working.
 * 2. We check a permission, hit an `await`, then act. State changed during
 *    that gap — a time-of-check to time-of-use (TOCTOU) race.
 *
 * We handle the first with an epoch (a generation counter) per principal and
 * the second by re-checking inside a short critical section right before the
 * mutation. Both are lab-sized, but the shape is the real one.
 */

export interface Principal {
  readonly id: string;
  readonly tenantId: string;
  readonly roles: readonly string[];
}

export class ForbiddenError extends Error {
  override readonly name = 'ForbiddenError';
}

export function createPermissionSource(seed: Readonly<Record<string, readonly string[]>>) {
  // This stands in for the authoritative store of permissions (a database or
  // policy service). The cache below must never become more authoritative.
  const table = new Map<string, Set<string>>(
    Object.entries(seed).map(([id, actions]) => [id, new Set(actions)]),
  );

  function can(principalId: string, action: string): boolean {
    return table.get(principalId)?.has(action) ?? false; // deny by default
  }

  function revokeAll(principalId: string): void {
    table.set(principalId, new Set<string>());
  }

  return { can, revokeAll };
}

export function createCachedAuthorizer(source: ReturnType<typeof createPermissionSource>) {
  const cache = new Map<string, { epoch: number; allow: boolean }>();
  const epochs = new Map<string, number>();

  function invalidate(principalId: string): void {
    // Bump the generation instead of deleting entries. Old entries stay but
    // can never match the new epoch, so a late write cannot resurrect them.
    epochs.set(principalId, (epochs.get(principalId) ?? 0) + 1);
  }

  function can(principal: Principal, action: string): boolean {
    const epoch = epochs.get(principal.id) ?? 0;
    const key = `${principal.id}|${action}`;
    const hit = cache.get(key);
    if (hit !== undefined && hit.epoch === epoch) return hit.allow;

    // Miss or stale entry: go back to the source of truth.
    const allow = source.can(principal.id, action);
    cache.set(key, { epoch, allow });
    return allow;
  }

  return { can, invalidate };
}

/** A tiny async mutex: only one critical section runs at a time. */
export function createMutex() {
  let tail: Promise<void> = Promise.resolve();

  async function runExclusive<T>(work: () => Promise<T> | T): Promise<T> {
    let release!: () => void;
    const turn = new Promise<void>((resolve) => {
      release = resolve;
    });
    const previous = tail;
    tail = turn;
    await previous;
    try {
      return await work();
    } finally {
      release();
    }
  }

  return { runExclusive };
}

export interface RefundRecord {
  readonly id: string;
  status: 'paid' | 'refunded';
}

export function createRefundService(
  source: ReturnType<typeof createPermissionSource>,
  seed: readonly RefundRecord[],
) {
  const mutex = createMutex();
  const records = new Map(seed.map((record) => [record.id, { ...record }]));

  async function refund(
    principal: Principal,
    orderId: string,
    /** Lab hook: lets a test revoke access during the check/use gap. */
    onBeforeApply?: () => void,
  ): Promise<'refunded'> {
    return mutex.runExclusive(async () => {
      if (!source.can(principal.id, 'order:refund')) throw new ForbiddenError('Forbidden');

      // This await is the realistic gap: another task could change state.
      await Promise.resolve();
      onBeforeApply?.();

      // Re-check after the gap, immediately before the state change. This is
      // what makes the check and the use effectively one operation.
      if (!source.can(principal.id, 'order:refund')) throw new ForbiddenError('Forbidden');
      const record = records.get(orderId);
      if (record === undefined) throw new Error('NotFound');
      record.status = 'refunded';
      return 'refunded' as const;
    });
  }

  function statusOf(orderId: string): 'paid' | 'refunded' | undefined {
    return records.get(orderId)?.status;
  }

  return { refund, statusOf };
}
