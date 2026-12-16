/**
 * You revoked the admin at 10:00. Their cached "allow" is from 09:59.
 *
 * Guess which answer the next request uses. Then picture a refund service
 * that checks permission, awaits a database call, and refunds anyway —
 * because the role was removed during that await. Both systems checked
 * authorization. Both acted on an old answer.
 *
 * An epoch makes stale cache entries harmless. A re-check right before the
 * write closes the gap between "yes" and "done".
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
  // This is the truth: a database or policy service in real life. The cache
  // below is only a copy. Never let the copy become the authority.
  const table = new Map<string, Set<string>>(
    Object.entries(seed).map(([id, actions]) => [id, new Set(actions)]),
  );

  function can(principalId: string, action: string): boolean {
    return table.get(principalId)?.has(action) ?? false; // no rule means no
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
    // Bump a generation instead of deleting entries. The stale entry can sit
    // there harmlessly — it can never match the new epoch. Even a late write
    // cannot resurrect an old "allow".
    epochs.set(principalId, (epochs.get(principalId) ?? 0) + 1);
  }

  function can(principal: Principal, action: string): boolean {
    const epoch = epochs.get(principal.id) ?? 0;
    const key = `${principal.id}|${action}`;
    const hit = cache.get(key);
    if (hit !== undefined && hit.epoch === epoch) return hit.allow;

    // Miss or stale? Ask the source. Cheap hits are fine. Wrong hits are not.
    const allow = source.can(principal.id, action);
    cache.set(key, { epoch, allow });
    return allow;
  }

  return { can, invalidate };
}

/** A tiny async lock: one critical section runs at a time. */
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
    /** Lab hook: lets a test yank the permission during the check/use gap. */
    onBeforeApply?: () => void,
  ): Promise<'refunded'> {
    return mutex.runExclusive(async () => {
      if (!source.can(principal.id, 'order:refund')) throw new ForbiddenError('Forbidden');

      // This await is the gap. In real life a database call sits here, and
      // the world can change while we wait.
      await Promise.resolve();
      onBeforeApply?.();

      // Re-check right before the write. Now there is no gap between "yes"
      // and "done" — which is the whole trick.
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
