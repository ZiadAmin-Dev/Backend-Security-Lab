# 03 — SQL injection

## 1. The Problem

A search endpoint builds `WHERE description LIKE '%${term}%'`. A customer types `tom' OR '1'='1` and the database sees a different question: every order, not just Tom's. The application did not lose access control in that moment — it handed the caller a pen and let them edit the SQL.

SQL injection is still one of the most common backend flaws because string concatenation is so natural to write.

## 2. The Concept

SQL injection happens when untrusted text becomes query *syntax*. The fix is to define the sentence in code and pass the words separately:

- **Parameterized query** — the driver sends SQL text and values on separate channels. A quote inside a value is a character, not the end of a string.
- **Prepared statement** — the database parses the SQL once, then binds values into it.
- **Dynamic identifiers** — table names, column names and `ASC`/`DESC` cannot be parameters. They are structure. Map the caller's choice to a small set of fixed, application-owned strings and reject anything else.
- **ORM safety** — an ORM helps with values but its query language can still be concatenated. HQL/JPQL injection is a thing.
- **Least privilege** — a read-only account limited to one view reduces what a successful injection can reach. It does not prevent the injection.

Parameterization does not decide whether the caller may see the matching rows. That is Stage 06's job.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureSqlQuery.ts`](../examples/vulnerable/src/insecureSqlQuery.ts):

```ts
const sql = `SELECT id, total FROM orders WHERE description LIKE '%${term}%'`;
return `${sql} ORDER BY ${column}`;
```

Why it fails: `term` can close the string literal, and `column` is appended as raw structure. Even a perfectly escaped `term` would not save the second line — the column was never restricted.

## 4. Secure Solution

[`examples/secure/src/sqlQuery.ts`](../examples/secure/src/sqlQuery.ts):

```ts
return {
  text: `SELECT id, total_cents FROM orders WHERE tenant_id = $1 AND description ILIKE $2 ORDER BY ${column} ${direction}`,
  values: [tenantId, `%${term}%`],
};
```

Read it carefully:

- The interpolated `column` comes from `SORT_COLUMNS[sort.field]`, a fixed map. `direction` is one of two literals. The caller never supplies text that reaches this string.
- `term` and `tenantId` go into `values` as `$1` and `$2`. `tom' or '1'='1` is one literal search string.
- `resolveSort` rejects unknown fields and directions instead of defaulting. Deny by default applies here too.
- `buildOrderLookup` binds an id *after* validating it. Validation complements the parameter; it does not replace it.

## 5. Verification

[`examples/secure/tests/sqlQuery.test.ts`](../examples/secure/tests/sqlQuery.test.ts) checks that the hostile term never appears in query text but does appear in `values`, that sort structure comes from the fixed map, that unknown choices are refused, and that ids are bound. The vulnerable tests show both injections producing altered SQL. No real database is contacted.

**Key takeaways:** bind values; map structural choices from fixed values; keep validation as a complement, never a substitute; use a least-privilege database account as defence in depth. PostgreSQL-specific identifier quoting and RLS belong in Stage 10.

Diagram: [03 — SQL injection](../diagrams/03-sql.md). Sources: [OWASP SQL Injection Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html), [Query Parameterization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Query_Parameterization_Cheat_Sheet.html).
