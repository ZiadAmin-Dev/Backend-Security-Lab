# Exercises — Stage 06

All exercises are local, use fake tenants and users, and contact no external service.

## Beginner — Recognize the issue

**Task:** In `../examples/vulnerable/src/insecureObjectAccess.ts`, find why changing the order id returns another customer's order. Then explain why using a random UUID instead of `o2` would not fix it.

**Expected behavior:** You can name the missing ownership check as the root cause and describe the id as an untrusted object reference.

**Acceptance criteria:**

- [ ] You identify the absent principal and ownership filter as the flaw.
- [ ] You explain the difference between an unguessable id and an authorization check.

## Intermediate — Fix and verify

**Task:** Write a scoped order lookup that takes a principal, checks the tenant boundary and ownership, and returns a projected view with no internal fields. Make forbidden and missing indistinguishable. Add tests for a neighbour's order, another tenant's order and an unknown id.

**Expected behavior:** A customer reads only their own order; a tenant admin may read a peer's order in the same tenant but not one from another tenant.

**Acceptance criteria:**

- [ ] All three negative cases return the same result.
- [ ] No response contains `internalNote`, `ownerId` or `tenantId`.
- [ ] `npm test` and `npm run typecheck` pass.

**Hint 1:** Compare with `../examples/secure/src/ownership.ts` only after trying your own version.
**Hint 2:** The filter belongs in the lookup, not in a check after the object was fetched.

## Challenge — Repair a broken orders API

**Task:** A reporting endpoint lets any authenticated caller export orders by id. The API accepts a `role` field on profile updates, uses cache key `${kind}:${id}`, and a receipt job has no tenant id. Findings, rank them by impact, then write a corrected handler with tests. The handler must:

- verify the caller's permission for every object and the service's own grant;
- allowlist writable and readable fields;
- scope cache keys and job context to a tenant and fail closed without context;
- record an audit entry for a privileged export.

**Acceptance criteria:**

- [ ] A customer cannot export another tenant's order, even through the privileged service.
- [ ] `role`, `isAdmin` and `__proto__` in a request cannot change stored fields.
- [ ] Tenant B cannot read a cache entry written by tenant A; a job without a tenant is refused.
- [ ] The export writes an audit record naming the caller and the requested ids.
- [ ] Tests cover every bullet and `npm test` and `npm run typecheck` pass.

**Hint 1:** The service's power is a condition, not a substitute for the caller's power.
**Hint 2:** JSON.stringify of an array avoids delimiter collisions in cache keys.

## Solutions

Complete worked answers with code and tests are in [`solutions/learning-path/06-authorization/README.md`](../../../solutions/learning-path/06-authorization/README.md).
