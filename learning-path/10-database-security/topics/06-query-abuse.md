# 06 — Query abuse and transaction safety

## 1. The Problem

One endpoint returns `SELECT * FROM orders` with no `LIMIT`. Another holds a connection open while it does slow work. A migration adds `SET NOT NULL` to a large table during peak traffic, taking a lock that blocks every write. The database does exactly what it is asked; nobody set a ceiling.

## 2. The Concept

The database will not protect itself from unbounded work. Set limits in SQL and in configuration:

- **Row limits** — bound `LIMIT` server-side; never use a caller's number as the ceiling.
- **Statement timeouts** — `statement_timeout` caps a single query. A timeout that fires after the work is done is too late.
- **Pool caps** — leave room for admin connections; a pool with no cap exhausts the server's own slots.
- **Locks and deadlocks** — a wait cycle is a deadlock. Keep transactions short and access objects in a consistent order.
- **Isolation levels** — `READ COMMITTED` (PostgreSQL's default) takes a fresh snapshot per statement; two reads in one transaction can disagree. `REPEATABLE READ` gives a stable snapshot but can fail with a serialization error that the application must retry. `SERIALIZABLE` prevents anomalies, also with retries.
- **Migrations** — destructive changes and blocking index builds need a reviewed plan, a lock timeout and a rollout strategy. `CREATE INDEX CONCURRENTLY` avoids the long write lock.
- **Sequence values** do not roll back with a transaction — do not use a gap-free assumption as a security control.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureQueryAbuse.ts`](../examples/vulnerable/src/insecureQueryAbuse.ts) has no limit, no timeout, an infinite pool, a wait cycle and a `DROP TABLE` that passes review.

## 4. Secure Solution

[`examples/secure/src/queryAbuse.ts`](../examples/secure/src/queryAbuse.ts):

- `boundedLimit` clamps a caller's number; `withinStatementTimeout` and `poolHasCapacity` bound time and connections.
- `wouldDeadlock` follows the wait graph and reports cycles.
- `isolationPrevents` records which phenomena each level excludes.
- `migrationIsSafe` refuses destructive statements and non-concurrent index builds.

## 5. Verification

[`examples/secure/tests/queryAbuse.test.ts`](../examples/secure/tests/queryAbuse.test.ts) checks each bound, the deadlock cycle, isolation guarantees and migration decisions. The vulnerable tests show the unbounded behaviour.

**Key takeaways:** bound rows, time and connections; keep transactions short; know your isolation level's promises; review migrations. Stage 09 covered API-level cost ceilings; this is the database's own layer.

Diagram: [06 — Query abuse](../diagrams/06-query.md). Sources: [PostgreSQL Transaction Isolation](https://www.postgresql.org/docs/current/transaction-iso.html) (PostgreSQL 19), [OWASP Database Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Database_Security_Cheat_Sheet.html).
