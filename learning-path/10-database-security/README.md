# Stage 10 — Database and Data Security

**Status:** Planned — no lessons are implemented yet.

## 1. Stage Overview

This stage teaches how to protect stored information, database access, and data movement through a backend. It is the deepest data-security stage and assumes PostgreSQL examples. After completing it, the learner can design least-privilege database access, explain RLS bypass conditions, keep tenant context isolated across pooled connections, and protect data through its lifecycle.

## 2. Prerequisites

- [Stage 06](../06-authorization/README.md) — tenant and object authorization.
- [Stage 07](../07-input-validation-and-injection/README.md) — SQL injection basics.
- [Stage 09](../09-rest-api-security/README.md) — API data exposure.
- Basic SQL: `GRANT`, `CREATE ROLE`, and transactions are introduced here.

## 3. Learning Objectives

- Explain how PostgreSQL roles, inheritance, grants, and default privileges affect application security.
- Design separate application, migration, administrative, and reporting accounts with least privilege.
- Identify conditions that bypass RLS: owner, superuser, `BYPASSRLS`, and disabled RLS.
- Apply `FORCE ROW LEVEL SECURITY`, restrictive policies, and safe policy design.
- Demonstrate tenant context leakage through pooled connections and prevent it.
- Explain `SECURITY DEFINER`, unsafe `search_path`, dangerous extensions, and privilege escalation.
- Detect resource abuse: unbounded queries, pool exhaustion, locks, deadlocks, and unsafe transactions.
- Protect data at rest and in transit, manage keys, secure backups and replicas, and control exports.
- Verify that unauthorized database operations are rejected by database-level tests.

## 4. Topics and Subtopics

**Access and privileges.** Database users, roles, membership, schema/table/sequence/function/column privileges, grants and revocation, default privileges, excessive privileges, shared credentials, and connection string exposure. Application accounts should not own tables or hold administrative rights.

**PostgreSQL mechanisms.** RLS policies are evaluated per row; permissive policies combine with OR and restrictive with AND. Owners normally bypass RLS unless `FORCE ROW LEVEL SECURITY` is set; superusers and `BYPASSRLS` roles always bypass it. Policy expressions that query other rows can have race conditions. Referential integrity checks can create covert channels. `row_security = off` causes errors rather than silent filtering, which matters for backups.

**Query and database abuse.** SQL injection, unsafe dynamic identifiers, expensive and unbounded queries, missing limits, connection pool exhaustion, lock contention, deadlocks, unsafe transaction boundaries, and unsafe migrations.

**Data protection.** Classification, minimization, hashing versus encryption, key management and rotation, backups and snapshots, replicas and read-only access, exports, query logs, development data exposure, masking, anonymization, retention, deletion, and audit logging.

**Distributed boundaries.** Database-per-service, shared database risks, regional isolation, read replica security, cross-service access, outbox/inbox data, credential rotation, and background-worker permissions.

## 5. Practical Backend Context

Use a local PostgreSQL instance with two tenants and an orders table. Use a connection pooler to demonstrate context leakage. Add a migration account, a reporting role, and a mocked background worker. All records must be synthetic.

## 6. Practical Labs and Implementation Plan

- **Lab 1 — Roles and privileges:** least-privilege application role versus an over-privileged role; demonstrate what each can do.
- **Lab 2 — RLS:** tenant policies, `FORCE ROW LEVEL SECURITY`, owner and `BYPASSRLS` bypass, permissive/restrictive policies, and policy race conditions.
- **Lab 3 — Pooled context:** tenant context set per transaction, reused connection leakage, and cross-tenant read prevention.
- **Lab 4 — Query abuse and data protection:** unbounded queries, locks, migration safety, backup access, masking, and log redaction.
- **Design exercise:** design database-per-service boundaries and a secret rotation plan.

## 7. Testing and Verification

Write database-level tests under different roles proving denied reads, writes, and cross-tenant access. Test RLS bypass conditions explicitly. Verify pool context is reset. Test query limits and migration behavior. Do not rely only on application-layer tests; the database must reject unauthorized operations itself.

## 8. Common Mistakes and Misconceptions

- Assuming mentioning RLS means tenant isolation is complete.
- Letting the application role own tables.
- Forgetting that table owners bypass RLS by default.
- Reusing a connection without resetting tenant context.
- Treating backups and replicas as automatically safe.
- Logging query parameters containing personal data.

## 9. References

- [PostgreSQL Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) — RLS behavior and bypass conditions.
- [PostgreSQL documentation](https://www.postgresql.org/docs/) — roles, grants, and transaction behavior; record the version used.
- [OWASP Database Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Database_Security_Cheat_Sheet.html) — database security practices.
- [OWASP ASVS 5.0.0](https://asvs.owasp.org/) — data protection requirements.

## Navigation

- [Learning path](../README.md)
- [Curriculum Stage 10](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-10--database-and-data-security)
- [Progress](../../docs/progress/progress.md)
- [Stage specification template](../../docs/templates/stage-spec-template.md)
