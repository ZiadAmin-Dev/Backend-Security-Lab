# Stage 10 — Database and Data Security

**Status:** Published — tests run; learner completion not recorded.
**Goal:** Protect stored information, database access, and data movement through a backend.
**Prerequisites:** [Stage 06](../06-authorization/README.md), [Stage 07](../07-input-validation-and-injection/README.md), [Stage 09](../09-rest-api-security/README.md). Basic `GRANT` and transaction concepts are introduced here.
**Estimated time:** 180–210 minutes.

## Secure versus insecure — the core idea

We build **two versions of every important decision** in this stage. That is not because one file is "good" and the other "bad" — it is because a security theory only becomes real when you can point at the exact line that breaks it and the exact line that fixes it. The insecure file shows the root cause in isolation; the secure file shows the mitigation with its assumptions exposed.

The theory behind every pair is the same:

1. **Find the boundary.** A role, a row policy, a pooled session, a `search_path`, a backup copy — each is a claim, not a fact.
2. **Name the root cause, not the symptom.** "The tenant leaked" is a symptom. "The app role owned the table and RLS was never forced" is the root cause.
3. **State attacker capability.** Read another tenant's row, shadow an unqualified name, borrow a stale connection, drop a table with a shared superuser credential.
4. **Explain the mitigation mechanism.** Least-privilege accounts, FORCE RLS, `SET LOCAL`, pinned paths, bounds, authenticated encryption and access-controlled copies — and *why* each breaks the attack.
5. **Admit the limits.** No real PostgreSQL server runs here. Models show decisions; they cannot prove a specific configuration.
6. **Show the proof.** The test that fails on the insecure version and passes on the secure one.

| Topic | Insecure file | Secure file | Root cause in one line | Topic note |
|---|---|---|---|---|
| Classification | `insecureClassification.ts` | `classification.ts` | Return everything, mask nothing, delete never | [01 — Classification](topics/01-classification.md) |
| Roles and grants | `insecureRoles.ts` | `roles.ts` | One superuser account owns all tables | [02 — Roles](topics/02-roles-and-grants.md) |
| Row-level security | `insecureRls.ts` | `rls.ts` | Owner bypass and permissive-only policies | [03 — RLS](topics/03-rls.md) |
| Pooled context | `insecureTenantContext.ts` | `tenantContext.ts` | Connection keeps the previous tenant | [04 — Pooled context](topics/04-pooled-context.md) |
| `SECURITY DEFINER` | `insecureDefiner.ts` | `definer.ts` | Writable schema in `search_path`, PUBLIC execute | [05 — Definer](topics/05-security-definer.md) |
| Query abuse | `insecureQueryAbuse.ts` | `queryAbuse.ts` | No limit, timeout, pool cap or migration review | [06 — Query abuse](topics/06-query-abuse.md) |
| Encryption and keys | `insecureEncryption.ts` | `encryption.ts` | ECB, fixed nonce, hard-coded key, no rotation | [07 — Encryption](topics/07-encryption-and-keys.md) |
| Data lifecycle | `insecureLifecycle.ts` | `dataLifecycle.ts` | Backups, replicas, exports and logs are weaker copies | [08 — Lifecycle](topics/08-data-lifecycle.md) |
| Boundaries | `insecureBoundaries.ts` | `boundaries.ts` | Shared database, no region or tenant in events | [09 — Boundaries](topics/09-boundaries.md) |

Read the stage README for the map and the shared theory; open a topic note when you want the full explanation of one pair. This two-layer shape is recorded in [ADR-0010](../../docs/design-decisions/ADR-0010-two-layer-stage-documentation.md).

## 1. Stage Overview

This is the deepest data-security stage. After it, the learner can design least-privilege database access, name the conditions that bypass RLS, keep tenant context isolated across pooled connections, explain `SECURITY DEFINER` and `search_path`, bound query work, and protect data through its lifecycle. PostgreSQL 19 was the current documented version at research time.

## 2. Prerequisites

Stage 06 for object/tenant authorization, Stage 07 for injection and parameterization, Stage 09 for API data exposure. Basic SQL is enough; roles, grants and transactions are explained here.

## 3. Learning Objectives

- Explain role inheritance, grants, default privileges and why the app must not own tables.
- Apply RLS policies, `FORCE ROW LEVEL SECURITY`, restrictive policies and the bypass conditions.
- Reset pooled connection context and refuse context-free workers.
- Write `SECURITY DEFINER` functions with a pinned `search_path` and no PUBLIC execute.
- Bound queries, time, pool use and migrations; explain isolation levels.
- Choose hashing or encryption correctly, use authenticated modes and rotate keys.
- Protect backups, replicas, exports and logs; enforce service, tenant and region boundaries.

## 4. Topics and Subtopics

Nine topic notes carry the depth: [classification](topics/01-classification.md), [roles](topics/02-roles-and-grants.md), [RLS](topics/03-rls.md), [pooled context](topics/04-pooled-context.md), [definer](topics/05-security-definer.md), [query abuse](topics/06-query-abuse.md), [encryption](topics/07-encryption-and-keys.md), [lifecycle](topics/08-data-lifecycle.md), [boundaries](topics/09-boundaries.md). Each explains the concept, why it matters, the failure mode, the mechanism, attacker impact, mitigation and limits.

## 5. Practical Backend Context

Nine focused secure modules and nine vulnerable modules, all in memory with synthetic tenants, roles and records. PostgreSQL behaviour is modelled as pure functions; no server, replication stream or real personal data is involved. The encryption test uses real AES-256-GCM with a random lab key. Diagrams are split into an [index](diagrams/README.md) and nine focused flows.

## 6. Practical Labs and Implementation Plan

Labs 1–4 map to the stage README's plan: roles and privileges, RLS, pooled context, and query abuse/data protection. The remaining modules cover definer functions, encryption, lifecycle and distributed boundaries. Each has a vulnerable example, a secure implementation and negative tests. The design exercise asks for database-per-service boundaries and a secret rotation plan. Do not install or configure a real database here.

## 7. Testing and Verification

Run `npm install`, `npm test`, `npm run typecheck`. The 53 tests across 18 files prove role grants, RLS bypasses, pool reset, pinned paths, query bounds, encryption integrity, log redaction and boundary decisions. They explicitly do not prove a specific PostgreSQL configuration — database-level tests under real roles are required in production.

## 8. Common Mistakes and Misconceptions

Treating RLS as complete without testing owners and `BYPASSRLS`; letting the app own tables; reusing a connection without resetting context; trusting `search_path`; unbounded queries and blocking migrations; logging parameter values; treating backups and replicas as automatically safe; assuming a shared credential expresses a boundary.

## 9. References

[PostgreSQL Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html), [GRANT](https://www.postgresql.org/docs/current/sql-grant.html), [Schemas/search_path](https://www.postgresql.org/docs/current/ddl-schemas.html), [CREATE FUNCTION](https://www.postgresql.org/docs/current/sql-createfunction.html), [Transaction Isolation](https://www.postgresql.org/docs/current/transaction-iso.html), [OWASP Database Security](https://cheatsheetseries.owasp.org/cheatsheets/Database_Security_Cheat_Sheet.html), [Cryptographic Storage](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html), [OWASP ASVS 5.0.0](https://asvs.owasp.org/) and the [stage references](references.md).

## Lesson

### 1. Motivation and problem

A superuser app account owns every table. RLS exists but never applies. A pooled connection remembers the wrong tenant. A definer function reads an attacker's temp table. A backup silently omits rows. Each setup looks reasonable in review and fails at the data layer.

### 2. Mental model

The database is the last boundary. Application checks can be bypassed by a different client, a worker or an injection flaw. Privileges, row policies, session state and copies of the data each enforce (or fail to enforce) a decision independently.

### 3. Technical explanation

Separate accounts by job and grant narrowly. Enable RLS with FORCE for owners, combine permissive and restrictive policies, and make `row_security = off` error. Use `SET LOCAL` and reset pooled connections. Pin `search_path` with `pg_temp` last and revoke PUBLIC execute. Bound rows, time and connections; choose an isolation level and retry on serialization failures. Hash what you verify, encrypt what you read, keep keys separate and rotate them. Treat every copy — backup, replica, export, log — as data with its own controls.

### 4. Practical backend example

Secure modules: [classification.ts](examples/secure/src/classification.ts), [roles.ts](examples/secure/src/roles.ts), [rls.ts](examples/secure/src/rls.ts), [tenantContext.ts](examples/secure/src/tenantContext.ts), [definer.ts](examples/secure/src/definer.ts), [queryAbuse.ts](examples/secure/src/queryAbuse.ts), [encryption.ts](examples/secure/src/encryption.ts), [dataLifecycle.ts](examples/secure/src/dataLifecycle.ts), [boundaries.ts](examples/secure/src/boundaries.ts). Vulnerable comparisons are in `examples/vulnerable/src/`.

### 5. Vulnerable versus secure implementation

See the comparison table above and the nine topic notes. Every difference is backed by a test that fails on the insecure version.

### 6. Testing and verification

53 tests pass across 18 files. The worked solution adds 5 tests. They prove modelled decisions, not a real database configuration.

### 7. Trade-offs and real-world context

Per-service databases are cleaner but cost more to operate. FORCE RLS protects owners but needs careful policy design and race analysis. Serializable isolation prevents anomalies but requires retries. Envelope encryption simplifies key handling but adds infrastructure. Backups need restore drills, not just encryption.

### 8. Common mistakes

Assuming RLS means isolation; app-owned tables; plain `SET` on pooled connections; untrusted `search_path`; no query limits; secrets in logs; treating replicas as safe; one shared credential for every service.

### 9. Exercises and challenges

See [exercises/README.md](exercises/README.md) and the [worked solutions](../../solutions/learning-path/README.md).

### 10. Knowledge check

1. Why does `FORCE ROW LEVEL SECURITY` matter when the app owns the table?
2. Why is `pg_temp` last in a definer function's `search_path`?
3. Why must a pooled connection clear tenant context on release?
4. When do you hash and when do you encrypt?
5. What do these tests prove, and what do they not prove?

### 11. Cleanup

No servers, databases or files are created. Remove experiment scripts and local `.env` files; never commit real credentials, keys or personal data.

### 12. Completion

Implemented and tested. Record learner completion in [progress.md](../../docs/progress/progress.md).

## Navigation

- [Learning path](../README.md)
- [Previous stage: Stage 09](../09-rest-api-security/README.md)
- [Next stage: Stage 11](../11-file-security/README.md)
- [Topic notes index](topics/README.md)
- [Diagram index](diagrams/README.md)
- [Curriculum Stage 10](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-10--database-and-data-security)
- [Stage specification template](../../docs/templates/stage-spec-template.md)
- [Progress](../../docs/progress/progress.md)
