# 04 — Tenant context on pooled connections

## 1. The Problem

A request sets `app.tenant = 't1'` on a pooled connection and returns it to the pool without clearing it. The next request, for tenant `t2`, borrows the same connection. If its code forgets to set the context, it reads tenant `t1`'s rows. RLS did exactly what it was told — the session still said `t1`.

Background jobs are worse: a worker with no tenant id either sees nothing or, in a weak design, everything.

## 2. The Concept

A connection pool reuses physical connections. Session state travels with them:

- Use `SET LOCAL app.tenant = ...` inside a transaction so the value is scoped to that transaction. A plain `SET` survives it.
- **Reset on release**, on success *and* on the error path. The release is the step everyone forgets.
- Derive the tenant from an authenticated context, not a request parameter the caller can choose.
- Treat **missing context as no rows**, never "all rows". A worker must carry its tenant id from the request that queued it.
- Test the leak explicitly: borrow, set, release, borrow again, and assert the second borrower sees no stale tenant.

The same rule applies to advisory locks, `search_path`, temporary tables and any other session setting — they all belong to the connection, not the request.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureTenantContext.ts`](../examples/vulnerable/src/insecureTenantContext.ts) uses a plain `SET`, does nothing on release, and returns all rows when no tenant is set.

## 4. Secure Solution

[`examples/secure/src/tenantContext.ts`](../examples/secure/src/tenantContext.ts):

- `acquire` returns a connection whose `setTenant` models `SET LOCAL`.
- `release` always clears the memory.
- `rowsForTenant` returns zero rows for a `null` context.
- `jobTenant` refuses a worker without a tenant id.

## 5. Verification

[`examples/secure/tests/tenantContext.test.ts`](../examples/secure/tests/tenantContext.test.ts) borrows the pool twice and proves the stale tenant is gone, checks the missing-context case and the `SET LOCAL` statement, and refuses a context-free job. The vulnerable test shows the leak.

**Key takeaways:** scope context to the transaction; reset on every release; fail closed with no rows when context is missing. Stage 19 revisits context across services and workers.

Diagram: [04 — Pooled context](../diagrams/04-pooled-context.md). Sources: [PostgreSQL SET](https://www.postgresql.org/docs/current/sql-set.html), [PostgreSQL Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html).
