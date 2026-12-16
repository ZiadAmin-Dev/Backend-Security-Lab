# 02 — Database roles and least privilege

## 1. The Problem

The application connects as `postgres`, owns every table, and its password works from any host. A SQL injection flaw in the app becomes a full database compromise: the app role can drop tables, grant privileges and bypass RLS because it owns the objects. One credential shared by every service makes the blast radius the whole database.

## 2. The Concept

PostgreSQL unifies users and groups into **roles**. A role's effective privileges are the sum of its grants, the grants of roles it inherits from, and anything granted to `PUBLIC`. `GRANT OPTION` lets a recipient pass privileges on; `ADMIN OPTION` does the same for role membership. Ownership is not a grantable privilege — owners can alter or drop their objects.

Least privilege at the database layer:

- Separate accounts: **app** (row reads/writes), **migration** (schema changes), **admin** (roles), **reporting** (narrow reads). Never the built-in superuser.
- The app must not own the tables it uses. Owners normally bypass RLS.
- Grant at column or view level where possible, not `ALL TABLES IN SCHEMA ... TO PUBLIC`.
- Restrict which hosts may connect (`pg_hba.conf`) — a password is not a network boundary.
- Default privileges for *future* objects matter: a migration role that creates a table can accidentally grant the world access to it.
- A role whose privileges are inherited but which cannot `SET ROLE` should not own objects: members can otherwise redefine its functions as a Trojan horse.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureRoles.ts`](../examples/vulnerable/src/insecureRoles.ts) uses `postgres` as the app role, grants `ALL` to `PUBLIC` and accepts a connection from any host.

## 4. Secure Solution

[`examples/secure/src/roles.ts`](../examples/secure/src/roles.ts):

- `effectivePrivileges` walks role inheritance with a cycle guard.
- `accountIsLeastPrivilege` refuses superuser, `BYPASSRLS`, ownership and privileges outside the account's job.
- `connectionAllowed` checks an explicit host allowlist.
- `usesBuiltinAdmin` flags `postgres`, `root`, `sa` and `sys`.

## 5. Verification

[`examples/secure/tests/roles.test.ts`](../examples/secure/tests/roles.test.ts) proves inheritance, cycle safety, the four account types, host restriction and built-in admin detection. The vulnerable tests show the over-privileged setup.

**Key takeaways:** separate accounts by job; do not let the app own tables; grant narrowly; restrict hosts. RLS and definer functions build on this foundation.

Diagram: [02 — Roles](../diagrams/02-roles.md). Sources: [PostgreSQL GRANT](https://www.postgresql.org/docs/current/sql-grant.html), [OWASP Database Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Database_Security_Cheat_Sheet.html) (PostgreSQL 19 documented).
