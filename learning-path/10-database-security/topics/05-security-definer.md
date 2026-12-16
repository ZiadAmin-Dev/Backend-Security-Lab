# 05 — SECURITY DEFINER and search_path

## 1. The Problem

A helper function reads `pwds` to check a password. It is `SECURITY DEFINER`, so it runs as its powerful owner. The caller can create a temporary table named `pwds` in `pg_temp` — which is searched first by default. The function reads the attacker's table instead of the owner's, and the check is meaningless.

## 2. The Concept

- `SECURITY INVOKER` (the default) runs a function with the caller's privileges. `SECURITY DEFINER` runs it as the owner — useful for a narrow, reviewed operation.
- `search_path` determines how unqualified names resolve. Adding a schema to it means trusting everyone who can create objects there. `pg_temp` is searched first by default and is normally writable by anyone.
- PostgreSQL's documented safe arrangement: set `search_path` to trusted schemas **and put `pg_temp` last**.
- New functions grant `EXECUTE` to `PUBLIC` by default. Revoke it and grant selectively **inside the same transaction** that creates the function, so there is no window where everyone can call it.
- A definer function owned by a superuser amplifies every mistake. Do not do it.
- Extensions add functions and behaviours. Keep an allowlist; procedures in untrusted languages and file access extensions deserve particular scrutiny.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureDefiner.ts`](../examples/vulnerable/src/insecureDefiner.ts) has no `SET search_path`, leaves PUBLIC execute and loads any extension.

## 4. Secure Solution

[`examples/secure/src/definer.ts`](../examples/secure/src/definer.ts):

- `isSafeSearchPath` requires trusted schemas first and `pg_temp` last.
- `definerSafety` also requires PUBLIC execute revoked, the revoke in the same transaction and a non-superuser owner.
- `safeDefinerStatement` renders the model SQL; `dangerousExtension` flags reviewed-risky extensions.

## 5. Verification

[`examples/secure/tests/definer.test.ts`](../examples/secure/tests/definer.test.ts) checks each condition and the dangerous-extension list. The vulnerable tests show the unsafe function and PUBLIC grant.

**Key takeaways:** pin `search_path` with `pg_temp` last; revoke PUBLIC execute in the creating transaction; do not run definer code as superuser; allowlist extensions. Stage 03 covered untrusted name resolution at the application layer; this is the database equivalent.

Diagram: [05 — Definer](../diagrams/05-definer.md). Sources: [PostgreSQL CREATE FUNCTION](https://www.postgresql.org/docs/current/sql-createfunction.html), [PostgreSQL Schemas and search_path](https://www.postgresql.org/docs/current/ddl-schemas.html) (PostgreSQL 19).
