# Exercises — Stage 10

All exercises are local, use synthetic data, and contact no database server or external service.

## Beginner — Recognize the issue

**Task:** In `../examples/vulnerable/src/insecureRls.ts`, find why the owner sees another tenant's row. Then explain what `FORCE ROW LEVEL SECURITY` changes and why a superuser still bypasses the policy.

**Expected behavior:** You can name ownership as the bypass and distinguish `row_security = off` (error) from silently disabled filtering.

**Acceptance criteria:**

- [ ] You identify the owner bypass.
- [ ] You explain why a backup must not silently omit filtered rows.

## Intermediate — Fix and verify

**Task:** Write a connection-pool wrapper that sets tenant context with `SET LOCAL`, clears it on every release including the error path, and returns zero rows when no context is present. Add a test that borrows the pool twice and proves the second borrower sees no stale tenant.

**Expected behavior:** No request can inherit another request's tenant from a pooled connection.

**Acceptance criteria:**

- [ ] Context is cleared on release.
- [ ] Missing context returns no rows, never all rows.
- [ ] `npm test` and `npm run typecheck` pass.

**Hint 1:** Compare with `../examples/secure/src/tenantContext.ts` only after trying your own version.
**Hint 2:** Session state belongs to the physical connection, not the request.

## Challenge — Repair the data layer

**Task:** A service reads and deletes orders. Its account is a superuser that owns the table, RLS is not forced, the pool keeps tenant context, a definer helper uses a writable `search_path`, reads have no LIMIT, query logs contain emails and passwords, and backups are plaintext and untested. Identify the findings, rank them, then write a corrected layer with tests. It must:

- use separate least-privilege accounts and never let the app own tables;
- apply tenant-scoped RLS with FORCE and fail loudly when `row_security` is off;
- reset pooled context and refuse context-free workers;
- pin `search_path` with `pg_temp` last and revoke PUBLIC execute in the creating transaction;
- bound rows, time and pool use;
- redact logs and require encrypted, restricted, restore-tested backups.

**Acceptance criteria:**

- [ ] Cross-tenant reads and cross-owner deletes are refused at the data layer.
- [ ] A second pool borrower sees no stale tenant.
- [ ] Logs contain no secrets; backup acceptance requires a restore test.
- [ ] Tests cover every bullet and `npm test` passes.

**Hint 1:** The database must reject the operation itself, not just the application API.
**Hint 2:** RLS has escape hatches — name and test each one.

## Solutions

Complete worked answers with code and tests are in [`solutions/learning-path/10-database-security/README.md`](../../../solutions/learning-path/10-database-security/README.md).
