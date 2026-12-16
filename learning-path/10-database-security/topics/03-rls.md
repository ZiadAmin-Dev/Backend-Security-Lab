# 03 — Row-level security

## 1. The Problem

A multi-tenant table has an RLS policy on `tenant_id`. A customer reads another tenant's order anyway: the application role owns the table, so the policy never applied. During a backup someone set `row_security = off`, and the copy silently omitted filtered rows. Both are "we have RLS" in a code review.

## 2. The Concept

**Row-level security** filters rows per user. With no policy, enabling RLS means default deny. Important details from PostgreSQL 19:

- **Owners normally bypass RLS.** `ALTER TABLE ... FORCE ROW LEVEL SECURITY` makes the owner subject to it.
- **Superusers and `BYPASSRLS` roles always bypass it.** Those are administrative credentials, never application credentials.
- **Permissive policies combine with OR** (the default). **Restrictive policies combine with AND.** A useful pattern is a permissive tenant policy plus a restrictive connection policy.
- **`row_security = off`** does not disable the policy: it makes a query that would be filtered **error** instead. That is what you want during backups — investigate rather than ship an incomplete copy.
- **Referential integrity checks bypass RLS** by design, which can create a covert channel.
- **Policy expressions that sub-select other rows can race.** A privilege change and a concurrent `FOR UPDATE` can let a user see a row under an old privilege snapshot. Prefer expressions over the current row; otherwise use row locks or explicit table locks and accept the cost.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureRls.ts`](../examples/vulnerable/src/insecureRls.ts) lets an owner see any tenant, only uses permissive policies and runs a backup with `row_security = off`.

## 4. Secure Solution

[`examples/secure/src/rls.ts`](../examples/secure/src/rls.ts):

- `rlsAllows` names every bypass and order: disabled, `rowSecurity=off` (throw), superuser/BYPASSRLS, owner without FORCE.
- Then it requires at least one matching permissive policy and no failing restrictive policy.
- `tenantPolicy` and `localOnlyPolicy` show the OR-plus-AND pattern.
- `policyReadsOtherRows` flags the race-prone design; `referentialChecksBypassRls` records the covert-channel caveat.

## 5. Verification

[`examples/secure/tests/rls.test.ts`](../examples/secure/tests/rls.test.ts) checks tenant scoping, all four bypass conditions, the loud failure, restrictive AND and the integrity caveat. The vulnerable tests show the owner bypass.

**Key takeaways:** RLS is a database rule with explicit escape hatches; name and test each one. Force it for owners, never use it as the sole boundary for privileged roles, and make backups fail loudly.

Diagram: [03 — RLS](../diagrams/03-rls.md). Sources: [PostgreSQL Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) (PostgreSQL 19, current at research time).
