# 04 — NoSQL injection

## 1. The Problem

A login lookup sends the request body as its filter: `{ "email": "a@b.test", "password": { "$ne": null } }`. If the store treats that object as a query, "password equals something" became "password is not null" — and you just logged in without a password.

The shape is different from SQL, but the root cause is identical: the caller supplied query language, not data.

## 2. The Concept

Document databases express queries as objects. Operators such as `$ne`, `$gt`, `$where` and `$regex` are instructions to the query engine. A dotted key can reach into nested documents. If you spread a body into the filter, the caller chooses both values and operators.

Prevention:

- Build the filter in code, field by field, from an allowlist.
- Reject operator-looking keys (`$...`) and dotted keys at any depth. Object traversal must be bounded so a deeply nested body cannot exhaust resources.
- Reject the attempt rather than silently dropping operators — a silent drop hides the probe from your logs and tests.
- Validate values as plain strings with length limits.

An ORM or query builder does not automatically save you if you hand it a raw object from the request.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureNoSqlQuery.ts`](../examples/vulnerable/src/insecureNoSqlQuery.ts):

```ts
export function buildFilter(body: Record<string, unknown>): Record<string, unknown> {
  return { ...body };
}
```

Why it fails: `{"status":{"$ne":null}}` goes through untouched, and a `role` field the caller invented goes with it. The function cannot tell a condition from an operand because it never looks.

## 4. Secure Solution

[`examples/secure/src/nosqlQuery.ts`](../examples/secure/src/nosqlQuery.ts):

```ts
if (containsOperatorKeys(raw)) throw new Error('Query operators are not accepted');
for (const [key, value] of Object.entries(raw)) {
  if (!ALLOWED_FIELDS.has(key)) throw new Error('Invalid filter field');
  if (typeof value !== 'string' || value.length > 100) throw new Error('Invalid filter value');
  result[key] = value;
}
```

- `containsOperatorKeys` walks arrays and nested objects with a depth bound, rejecting `$` keys and dotted keys everywhere.
- Only named fields survive, and only as strings of bounded length.
- The result is a fresh object built from scratch. No caller object is reused as a query.

## 5. Verification

[`examples/secure/tests/nosqlQuery.test.ts`](../examples/secure/tests/nosqlQuery.test.ts) proves that named fields pass, invented fields fail, top-level and deeply nested operators fail, dotted keys fail, and wrong shapes or oversized values fail. The vulnerable tests show the operator object and the invented field passing straight through.

**Key takeaways:** never bind a request object directly into a document query; allowlist fields; reject operators at any depth; bound the traversal. Stage 10 covers database access more broadly.

Diagram: [04 — NoSQL](../diagrams/04-nosql.md). Sources: [OWASP NoSQL Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/NoSQL_Security_Cheat_Sheet.html), [Injection Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Injection_Prevention_Cheat_Sheet.html).
