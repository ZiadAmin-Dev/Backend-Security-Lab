# 04 — Pagination, filtering and sorting

## 1. The Problem

A client sends `pageSize=99999999` and `sort=created_at, (SELECT secret FROM users)`. The server builds `ORDER BY ${sort} LIMIT ${size}`. One request asks for every row and writes part of the SQL structure. Multiply it by a script and the API stops serving anyone else.

## 2. The Concept

**Unrestricted resource consumption** (OWASP API4:2023) includes unbounded record counts, expensive sorts and deep offsets. Two different controls are needed:

- **Values** (page number, page size, filter text) go through parameter binding and bounds. Stage 07 explains why values cannot become syntax.
- **Structure** (column name, sort direction, table) cannot be parameterized. Map the caller's choice to a small set of fixed, application-owned strings and reject anything else.

A cost model prices the work before doing it. Even a modest page can be expensive if the chosen sort joins or scans more data. A deep offset still walks rows in the database, so refuse offsets beyond a sensible range rather than pretending they are cheap.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecurePagination.ts`](../examples/vulnerable/src/insecurePagination.ts) interpolates both values straight into SQL:

```ts
return `SELECT * FROM orders ORDER BY ${column} LIMIT ${size}`;
```

## 4. Secure Solution

[`examples/secure/src/querySafety.ts`](../examples/secure/src/querySafety.ts):

- `page` and `pageSize` must be integers within small maxima.
- `sort` and `direction` are exact matches against fixed choices; `COLUMNS` maps them to real column names.
- `cost = pageSize * (sort === 'amount' ? 2 : 1)` is computed before execution and capped.
- `boundedOffset` refuses a page beyond the available rows.

## 5. Verification

[`examples/secure/tests/querySafety.test.ts`](../examples/secure/tests/querySafety.test.ts) checks bounded pages, mapped columns, rejection of SQL-shaped sort strings and the cost ceiling. The vulnerable tests show the injected column and million-row page.

**Key takeaways:** bind values, allowlist structure, price the query and refuse deep offsets. Database-level RLS and query limits are Stage 10; this is the API boundary.

Diagram: [04 — Query safety](../diagrams/04-query.md). Sources: [OWASP API4:2023](https://owasp.org/API-Security/editions/2023/en/0xa4-unrestricted-resource-consumption/), [OWASP SQL Injection Prevention](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html).
