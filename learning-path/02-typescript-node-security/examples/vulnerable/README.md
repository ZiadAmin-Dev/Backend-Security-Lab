# Vulnerable TypeScript boundary example

> **Warning: Intentionally Vulnerable Training Code**
>
> This example contains intentional security weaknesses. Run it only in the isolated local lab. Do not deploy it, expose it to the internet, use real credentials, or connect it to production systems.

## What is wrong

`src/validation.ts` shows two mistakes:

1. `register()` uses `as CreateUserInput` as if it validated a network body. The assertion only changes what the compiler assumes; at runtime a caller can send missing fields, wrong types, an `admin` role, and unexpected fields.
2. `mergeSettings()` recursively merges an object parsed from JSON. When the JSON contains `__proto__`, reading `target['__proto__']` returns `Object.prototype`, so attacker-controlled fields are written onto it.

## Running safely

The functions are pure and start no server. The vulnerable prototype-pollution test deletes the property it creates after each test. Run from `learning-path/02-typescript-node-security/`:

```sh
npm install
npm test
```
