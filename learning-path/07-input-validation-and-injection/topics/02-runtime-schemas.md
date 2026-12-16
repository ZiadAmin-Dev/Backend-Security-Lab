# 02 — Runtime schemas at the boundary

## 1. The Problem

A handler receives `{ "term": "shoes", "sort": "created", "role": "admin" }`. TypeScript says the body is a `SearchInput`, so the code moves on. At runtime that `role` field is real, and some later function spreads it into a user record. The type system never saw the request.

Stage 02 taught that `as` is not validation. This stage puts a strict schema at every boundary so the parsed type and the runtime value agree.

## 2. The Concept

A **schema** describes the shape a value must have: fields, types, ranges, allowed choices, array lengths. A **strict** object rejects fields that are not listed. A **DTO** is the narrow shape you hand onward — only what the next layer needs.

Two decisions matter:

- **Parse once, at the edge.** Every downstream function receives the parsed value, never the raw body. Otherwise one forgotten check reintroduces the whole problem.
- **Fail closed with a generic error.** Detailed parse errors are useful to you and a free schema map to an attacker. Log the details internally; return one message.

Validation complements parameterization. A value that passed a schema still goes into SQL as a parameter, because "well-formed" is not "safe in this context".

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureValidation.ts`](../examples/vulnerable/src/insecureValidation.ts):

```ts
export function acceptBody(body: unknown): SearchInput {
  return body as SearchInput;
}
```

Why it fails: `role: admin` travels through the system as if it were legitimate. Nothing rejects the unexpected field, nothing checks the types, and nothing bounds the size.

## 4. Secure Solution

[`examples/secure/src/schemas.ts`](../examples/secure/src/schemas.ts) uses Zod 4.6.7, the same version Stage 2 pinned:

```ts
export const searchQuerySchema = z.strictObject({
  term: z.string().min(1).max(100),
  page: z.number().int().min(1).max(1000).default(1),
  sort: z.enum(['created', 'amount']).default('created'),
  filters: z.array(filterSchema).max(5).default([]),
});
```

- `strictObject` is the mass-assignment barrier: `role: admin` is refused at the door.
- Nested objects get their own strict schema. Checking only the outer object would leave a hole in `filters`.
- Arrays have a maximum item count. A valid item repeated ten thousand times is still a resource problem.
- `safeParse` returns a result instead of throwing; the failure path returns `Invalid request` with no field-by-field leak.
- One semantic check the schema cannot express — the same filter field twice — runs after parsing.

## 5. Verification

[`examples/secure/tests/schemas.test.ts`](../examples/secure/tests/schemas.test.ts) proves defaults, missing and wrongly typed fields, invented fields, nested bad fields, array caps, duplicate filters and the generic error. The vulnerable test shows the assertion accepting the privileged field.

**Key takeaways:** strict schemas at boundaries; validate nested structures too; bound arrays and strings; parse once and pass only the parsed value; keep detailed errors internal. Stage 09 covers API-wide validation and response schemas; this stage is the boundary itself.

Diagram: [02 — Schemas](../diagrams/02-schemas.md). Sources: [OWASP Input Validation Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html), [Zod documentation](https://zod.dev/).
