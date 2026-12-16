# Secure database security examples

Nine focused modules map to the Stage 10 roadmap topics:

| Module | Topics |
|---|---|
| `classification.ts` | Classification, PII, minimization, masking, retention, synthetic fixtures |
| `roles.ts` | Roles, inheritance, grants, four least-privilege accounts, host restriction |
| `rls.ts` | Permissive/restrictive policies, default deny, owner and BYPASSRLS bypass, FORCE, `row_security` |
| `tenantContext.ts` | `SET LOCAL`, pooled connection reset, missing context, worker context |
| `definer.ts` | `SECURITY DEFINER`, pinned `search_path`, PUBLIC execute, extensions |
| `queryAbuse.ts` | Row limits, timeouts, pool caps, deadlocks, isolation levels, migrations |
| `encryption.ts` | Hash vs encrypt, AES-GCM, nonces, key separation and rotation |
| `dataLifecycle.ts` | Backups, replicas, exports, query logs, retention, audit events |
| `boundaries.ts` | Database-per-service, region, outbox tenant context, rotation |

Comments are written conversationally to explain *why* each decision matters. PostgreSQL behaviour is modelled as pure functions: no server, replication stream or real personal data is involved. The encryption test uses a random in-memory lab key with real AES-256-GCM.

Run from `learning-path/10-database-security/`:

```sh
npm install
npm test
npm run typecheck
```

## Limits

These tests prove modelled decisions, not a particular PostgreSQL configuration. Real deployments need tested `pg_hba.conf` rules, TLS verification, a reviewed migration process, RLS race analysis and backup restore drills. PostgreSQL 19 was the current documented version at research time.
