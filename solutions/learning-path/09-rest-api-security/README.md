# Solutions — Stage 09

Complete worked answers for the [Stage 09 exercises](../../../learning-path/09-rest-api-security/exercises/README.md).

## Beginner — Recognize the issue

In `insecureInventory.ts`, the debug route is dispatched exactly like the documented one:

```ts
return routes.get(path) ?? null;
```

There is no method check, version check or deprecation check. An attacker does not read your documentation; they enumerate hosts and paths. A documented API is not an inventory.

## Intermediate — Fix and verify

Full implementation: [`examples/secure/src/querySafety.ts`](../../../learning-path/09-rest-api-security/examples/secure/src/querySafety.ts)
Full tests: [`examples/secure/tests/querySafety.test.ts`](../../../learning-path/09-rest-api-security/examples/secure/tests/querySafety.test.ts)

Core of the fix:

```ts
if (typeof pageSize !== 'number' || pageSize < 1 || pageSize > MAX_PAGE_SIZE) throw new Error('Invalid pageSize');
if (params.sort !== 'created' && params.sort !== 'amount') throw new Error('Invalid sort');
const cost = pageSize * (params.sort === 'amount' ? 2 : 1);
if (cost > MAX_COST) throw new Error('Query too expensive');
```

The tests prove oversized pages, deep offsets, hostile sort fields and expensive sorts are refused before any work happens. They do not prove anything about a real database's query planner.

## Challenge — Repair the orders API

### Findings

| # | Finding | Root cause | Fix |
|---:|---|---|---|
| 1 | Debug version still reachable | No inventory or retirement decision | Unknown and deprecated routes return 404 |
| 2 | Caller writes sort column and page size | Query structure taken from input | Fixed column map, bounded page, cost ceiling |
| 3 | One global rate counter | No per-client state or refill | Per-client token buckets with cost and 429 |
| 4 | Whole object in response | Stored shape used as API shape | Project response fields |
| 5 | Role field accepted on write | No strict body allowlist | Reject unexpected fields with 400 |
| 6 | Mixed status codes | Error helper accepted arbitrary text | Generic fixed messages per status |
| 7 | Webhook replays and forgeries | No signature, freshness or dedupe | HMAC + timestamp + event-id record |

Finding 2 and 3 matter most: they turn one HTTP request into unbounded work. Finding 7 lets an attacker fake a paid event.

### Complete corrected implementation

File: [`src/secureOrdersApi.ts`](src/secureOrdersApi.ts)

One gate runs every check before the handler does any work:

```ts
if (definition === undefined) return fail(404);
if (!definition.methods.includes(request.method)) return fail(405);
if (request.identity === undefined || !request.identity.authenticated) return fail(401);
if (!request.identity.roles.includes(definition.role)) return fail(403);
if (!rateAllowed(request.identity.id, request.now, 5, 1)) return fail(429);
```

The webhook gate signs `${timestamp}.${rawBody}`, compares with `timingSafeEqual`, enforces a freshness tolerance and records event ids so retries are acknowledged without repeating side effects.

### Tests that verify the fix

File: [`tests/secureOrdersApi.test.ts`](tests/secureOrdersApi.test.ts)

```ts
it('separates 404, 405, 401 and 403', () => {
  const api = createSecureOrdersApi();
  expect(api.handle(request({ route: 'GET /api/debug' })).status).toBe(404);
  expect(api.handle(request({ method: 'DELETE' })).status).toBe(405);
  expect(api.handle(request({ identity: undefined })).status).toBe(401);
  expect(api.handle(request({ route: 'POST /api/orders/:id/refund', method: 'POST' })).status).toBe(403);
});
```

The remaining tests cover projected output, hostile queries and bodies, per-client rate limits, generic errors, and webhook signature/replay behaviour.

### Verification actually performed

```sh
cd solutions/learning-path/09-rest-api-security
../../../learning-path/09-rest-api-security/node_modules/.bin/vitest.cmd run
```

Result: **1 test file passed, 6 tests passed** with Vitest 3.2.7. The stage suite was run separately: **18 files, 54 tests passed**, and `tsc --noEmit` produced no errors.

### Limitations and residual risk

No real HTTP server, database, gateway, WebSocket, gRPC server or payment provider is involved. Time and identity are supplied by tests. Real deployments also need a maintained webhook verification library for the specific provider, network-level limits as a second layer, and shared rate-limit state across replicas. A gateway rule is never a substitute for the service checks shown here.

## Safety note

All hosts, secrets, identities and events are fake. Never point these examples at a real API or provider.
