# Solutions — Stage 10

Complete worked answers for the [Stage 10 exercises](../../../learning-path/10-database-security/exercises/README.md).

## Beginner — Recognize the issue

In `insecureRls.ts`, the application role owns the table:

```ts
if (input.isOwner) return true;
```

Table owners bypass RLS by default. Enabling a policy and letting the app own the table is not isolation. The fix is a separate owner role, `FORCE ROW LEVEL SECURITY`, and a database-level test that proves a cross-tenant row is invisible.

## Intermediate — Fix and verify

Full implementation: [`examples/secure/src/rls.ts`](../../../learning-path/10-database-security/examples/secure/src/rls.ts)
Full tests: [`examples/secure/tests/rls.test.ts`](../../../learning-path/10-database-security/examples/secure/tests/rls.test.ts)

Core of the fix:

```ts
if (context.superuser || context.bypassrls) return true;
if (context.isOwner && !context.forceRls) return true;
const permissive = context.policies.filter(p => p.effect === 'permissive' && p.matches(context));
if (permissive.length === 0) return false;
return !context.policies.some(p => p.effect === 'restrictive' && !p.matches(context));
```

The tests name every bypass explicitly: owner without FORCE, superuser, `BYPASSRLS`, disabled RLS, and the error on `row_security = off`. They model decisions — they do not run PostgreSQL.

## Challenge — Repair the data layer

### Findings

| # | Finding | Root cause | Fix |
|---:|---|---|---|
| 1 | Cross-tenant rows visible | App role owns table, RLS not forced | Separate role, FORCE RLS, scoped policy |
| 2 | Any operation by any role | One superuser credential | Four least-privilege accounts with narrow grants |
| 3 | Pooled connection leaks tenant | Context never reset on release | `SET LOCAL` plus reset on every release |
| 4 | Privileged function subverted | Writable schema in search_path, PUBLIC execute | Trusted schemas, `pg_temp` last, revoke in same transaction |
| 5 | Unbounded reads | No LIMIT or timeout | Bounded limit, statement timeout, pool cap |
| 6 | Secrets in logs and plaintext backups | No redaction, no encryption, no restore test | Redact, encrypt, restrict, test restore |

Finding 1 and 3 matter most: both bypass the intended tenant boundary without an attacker needing to defeat any check.

### Complete corrected implementation

File: [`src/secureDataLayer.ts`](src/secureDataLayer.ts)

One decision composes the important gates:

```ts
if (!privileges.includes(request.operation)) return { allowed: false, status: 403, ... };
if (request.rowTenant !== request.sessionTenant) return { allowed: false, status: 404, ... };
const limit = typeof requested === 'number' && requested >= 1
  ? Math.min(requested, MAX_LIMIT) : MAX_LIMIT;
```

The pool resets tenant context on release, logs redact secret-named parameters, and backup acceptance requires encryption, restricted access and a tested restore.

### Tests that verify the fix

File: [`tests/secureDataLayer.test.ts`](tests/secureDataLayer.test.ts)

```ts
it('hides another tenant and another owner', () => {
  expect(decideAccess({ ...good, rowTenant: 't2' }).status).toBe(404);
  expect(decideAccess({ ...good, operation: 'DELETE', rowOwner: 'bob' }).status).toBe(404);
});
```

The remaining tests cover bounded limits, missing privileges, pooled reset, log redaction and backup acceptance.

### Verification actually performed

```sh
cd solutions/learning-path/10-database-security
../../../learning-path/10-database-security/node_modules/.bin/vitest.cmd run
```

Result: **1 test file passed, 5 tests passed** with Vitest 3.2.7. The stage suite was run separately: **18 files, 53 tests passed**, and `tsc --noEmit` produced no errors.

### Limitations and residual risk

No PostgreSQL server, replication stream or backup storage is involved. The models show the decisions a real database must enforce; they cannot prove a specific PostgreSQL configuration. A real deployment also needs tested `pg_hba.conf` rules, `scram-sha-256` credentials, TLS verification, a reviewed extension allowlist, RLS policy race analysis, and backup restore drills. Never put real personal data in the lab.

## Safety note

All roles, tenants, keys and records are fake. The AES-GCM test uses a random lab key generated in memory. Never use a real credential or personal record here.
