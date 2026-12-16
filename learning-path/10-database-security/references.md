# References — Stage 10

Sources actually consulted for this lesson. The `web-search` skill CLI is not on PATH in this environment (`websearch` was not recognized), so pages were read directly with `webfetch`. Earlier stages recorded the same constraint.

- [PostgreSQL 19 — Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) — default deny, permissive OR versus restrictive AND, owner bypass, `FORCE ROW LEVEL SECURITY`, superuser and `BYPASSRLS`, `row_security = off` errors, integrity-check covert channels and policy race conditions. Current at research time; PostgreSQL 19 was released 19 Nov 2026.
- [PostgreSQL 19 — GRANT](https://www.postgresql.org/docs/current/sql-grant.html) — `PUBLIC`, `WITH GRANT OPTION`, `ADMIN`/`INHERIT`/`SET` membership options, ownership, column-level grants, sequence privileges. Current.
- [PostgreSQL 19 — Schemas and search_path](https://www.postgresql.org/docs/current/ddl-schemas.html) — unqualified names, writable schemas in `search_path`, secure usage patterns, `REVOKE CREATE ON SCHEMA public FROM PUBLIC`. Current.
- [PostgreSQL 19 — CREATE FUNCTION](https://www.postgresql.org/docs/current/sql-createfunction.html) — `SECURITY INVOKER` vs `SECURITY DEFINER`, safe definer functions with `SET search_path = trusted, pg_temp`, revoking PUBLIC execute in the creating transaction. Current.
- [PostgreSQL 19 — Transaction Isolation](https://www.postgresql.org/docs/current/transaction-iso.html) — dirty/nonrepeatable/phantom reads, serialization anomalies, Read Committed snapshots, Repeatable Read and Serializable retry requirements, sequence values not rolling back. Current.
- [OWASP Database Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Database_Security_Cheat_Sheet.html) — isolation, TLS, account management, credentials outside source, least privilege at table/column/row level, backups and hardening. Current page.
- [OWASP Cryptographic Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html) — minimize storage, authenticated modes, CSPRNG nonces, key separation, rotation criteria, secrets management. Current page.
- [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) — data to exclude and safe log collection.
- [OWASP ASVS 5.0.0](https://asvs.owasp.org/) — data protection requirements. No specific requirement identifier is quoted because the 5.0.0 numbering was not re-verified for this lesson.
- [CWE-400](https://cwe.mitre.org/data/definitions/400.html) and [CWE-770](https://cwe.mitre.org/data/definitions/770.html) — uncontrolled resource consumption definitions.

## Tooling note

The stage pins the same dev toolchain as Stages 06–09: TypeScript, Vitest and Node types only (ADR-0005). The worked solution has no runtime dependency and reuses the stage's Vitest binary. `npm audit` reports dev-only advisories in Vitest 3.2.7 whose fix is a major upgrade; that is a repository-wide toolchain decision and was not applied. The advisories affect the test runner, not the lab examples.

## Local sources

- [Curriculum Stage 10](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-10--database-and-data-security)
- [Security lab rules](../../docs/overview/security-lab-rules.md)
- [Stage 06](../06-authorization/README.md) for the authorization models used here
