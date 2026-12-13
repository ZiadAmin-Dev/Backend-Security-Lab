# Secure TypeScript boundary example

`src/validation.ts` validates runtime values with Zod and derives the static type from the schema with `z.infer`. The declared type and the checked value cannot drift apart.

- `register()` rejects missing fields, wrong types, malformed emails, unexpected fields, and any client-supplied privileged role.
- `mergeSettings()` accepts only known setting keys, writes into a null-prototype object, and rejects a `__proto__` payload before any merge happens.

## Run the tests

From `learning-path/02-typescript-node-security/`:

```sh
npm install
npm test
npm run typecheck
```

## Limits

Validation is not authorization: a valid body is not proof that the caller may perform the action. This stage also does not cover request size limits (Stage 07) or how to verify identity (Stage 04). See the [lesson README](../../README.md) for details.
