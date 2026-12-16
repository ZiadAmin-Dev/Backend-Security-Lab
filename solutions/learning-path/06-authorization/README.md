# Solutions — Stage 06

Complete worked answers for the [Stage 06 exercises](../../../learning-path/06-authorization/exercises/README.md).

## Beginner — Recognize the issue

In `insecureObjectAccess.ts`, `getOrder(orderId)` takes no principal at all:

```ts
export function getOrder(orderId: string): RawOrder | undefined {
  return orders.get(orderId);
}
```

The id is the only input, so anyone who can guess or observe it gets the record. Replacing `o2` with a UUID makes guessing harder but does nothing about the missing entitlement check: a UUID seen in a log, a link or an API response is still a valid key. The fix is to filter by tenant and owner in the lookup.

## Intermediate — Fix and verify

Full implementation: [`examples/secure/src/ownership.ts`](../../../learning-path/06-authorization/examples/secure/src/ownership.ts)
Full tests: [`examples/secure/tests/ownership.test.ts`](../../../learning-path/06-authorization/examples/secure/tests/ownership.test.ts)

Core of the fix:

```ts
function findVisible(principal: Principal, orderId: string): OrderView | null {
  const order = records.get(orderId);
  if (order === undefined || !visibleTo(principal, order)) return null;
  return viewOf(order); // projected fields only
}
```

`visibleTo` checks the tenant boundary, then owner or admin policy. Missing and forbidden both return `null`, so the endpoint is not an existence oracle. The tests cover a neighbour's order, another tenant's order, an unknown id and internal-field leakage. They do not prove anything about a real database or an HTTP gateway.

## Challenge — Repair a broken orders API

### Findings

| # | Finding | Root cause | Fix |
|---:|---|---|---|
| 1 | Any caller exports any order | Service uses its own privilege without checking the caller (confused deputy) | Require both a service grant and caller entitlement per object |
| 2 | `role` / `isAdmin` accepted on update | Caller input spread into the stored object | Allowlist writable fields; assign known properties explicitly |
| 3 | Full profile returned | Storage shape used as the response shape | Cherry-pick fields; read allowlist depends on the viewer |
| 4 | Cache key `${kind}:${id}` | Tenant context absent from the key; delimiter collisions possible | `JSON.stringify([tenantId, kind, id])` |
| 5 | Job has no tenant id | Context dropped at the queue boundary | Fail closed when context is missing; scope the lookup |
| 6 | No audit for exports | Privileged action left no attributable record | Record caller, service and requested ids |

Finding 1 matters most: it turns one reporting endpoint into a cross-tenant data export. Finding 4 and 5 matter next because a cache or worker leak repeats silently over many requests.

### Complete corrected implementation

File: [`src/secureOrdersApi.ts`](src/secureOrdersApi.ts)

The module creates one API with a scoped order store, a field-allowlisted profile store, a tenant-keyed cache and an audit log. The decisive parts are:

```ts
function mayReadOrder(caller: Principal, order: Order): boolean {
  if (order.tenantId !== caller.tenantId && !caller.roles.includes('global-admin')) return false;
  return (
    order.ownerId === caller.id ||
    caller.roles.includes('tenant-admin') ||
    caller.roles.includes('global-admin')
  );
}

function exportOrders(caller: Principal, orderIds: readonly string[]) {
  if (!service.allowedActions.includes('report:export')) throw new ForbiddenError('Forbidden');
  const exported: Array<{ id: string; status: Order['status']; totalCents: number }> = [];
  for (const id of orderIds) {
    const order = orders.get(id);
    if (order === undefined || !mayReadOrder(caller, order)) throw new ForbiddenError('Forbidden');
    exported.push(orderView(order));
  }
  audit.push({ callerId: caller.id, serviceId: service.id, orderIds: [...orderIds] });
  return exported;
}
```

The service's grant is a condition, never a replacement for the caller's right. Field writes go through `WRITABLE = new Set(['displayName', 'email'])`, and the loop assigns into known properties instead of spreading input, so `role`, `isAdmin` and `__proto__` are ignored. `profileView` adds `role` only for admins and never exposes `isAdmin` or `tenantId`. Cache keys use `JSON.stringify` of an array, and `dispatchReceiptJob` throws `Missing tenant context` when the job lost its context.

### Tests that verify the fix

File: [`tests/secureOrdersApi.test.ts`](tests/secureOrdersApi.test.ts)

```ts
it('does not let a caller borrow the service grant', () => {
  const app = api();
  expect(app.exportOrders(alice, ['o1'])).toEqual([{ id: 'o1', status: 'paid', totalCents: 500 }]);
  expect(() => app.exportOrders(alice, ['o2'])).toThrow(ForbiddenError);
  expect(() => app.exportOrders(alice, ['o3'])).toThrow(ForbiddenError);
  expect(app.auditLog()).toEqual([
    { callerId: 'alice', serviceId: 'lab-reporting', orderIds: ['o1'] },
  ]);
});
```

The remaining tests cover scoped reads, projected fields, ignored privileged fields, viewer-dependent reads, tenant-separated cache entries, a job that fails closed, and tenant ids that contain the delimiter.

### Verification actually performed

```sh
cd solutions/learning-path/06-authorization
../../../learning-path/06-authorization/node_modules/.bin/vitest.cmd run
```

Result: **1 test file passed, 5 tests passed** with Vitest 3.2.7. The stage's own suite was also run separately: **14 files, 48 tests passed**, and `tsc --noEmit` produced no errors.

### Limitations and residual risk

No real HTTP server, database, identity provider, message broker or distributed lock is involved. The solution proves the modelled authorization decisions only. In production, caller identity must come from verified session/token context, tenant context must be signed or otherwise protected, and privileged exports need stronger audit integrity and retention. A distributed deployment also needs the cache invalidation and cross-service decision designs of Stage 19.

## Safety note

All tenants, users, orders, keys and the service identity are fake. Never use a real provider, tenant id or credential in this lab.
