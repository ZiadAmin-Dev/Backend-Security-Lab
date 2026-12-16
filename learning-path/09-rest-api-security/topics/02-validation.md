# 02 — API request and response validation

## 1. The Problem

An endpoint accepts `PATCH` with `text/plain`, finds a parser that handles it anyway, and returns the whole stored row — including `internalNote`. When parsing finally fails, the response says `Unexpected token at char 17`. A caller now knows the endpoint's parser, its accepted methods and its database shape without ever reading the source.

## 2. The Concept

Every part of an API request is a claim: method, content type, size, body fields, query values. Validate each at the boundary and answer with the semantically correct status:

- `405 Method Not Allowed` for a method the route does not support. Verb tampering is a real way to reach admin code.
- `415 Unsupported Media Type` for a body whose declared type is not supported. Do not sniff a parser from the bytes.
- `413 Payload Too Large` for an oversized body, before parsing it.
- `400 Bad Request` for a malformed or unexpected body.
- `401 Unauthorized` for missing or invalid credentials; `403 Forbidden` for a valid identity without permission. Never return `200` with an empty body — the client cannot tell "no data" from "not authenticated".
- `429 Too Many Requests` when a limit is hit; `500 Request failed` for internal errors, with no stack trace.

**Response validation** is the mirror image: project the fields the endpoint promises. A new secret column must not become an API field just because somebody added it to the table.

Secrets do not belong in URLs — they end up in logs, history and Referer headers. Put them in headers or bodies.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureValidation.ts`](../examples/vulnerable/src/insecureValidation.ts) accepts anything, returns the record unchanged and hands the parser message to the client. No content type check, no method allowlist, no projection.

## 4. Secure Solution

[`examples/secure/src/validation.ts`](../examples/secure/src/validation.ts):

- `validateRequest` checks method, content type, byte size and strict body fields, returning a status rather than throwing.
- `ALLOWED_FIELDS` refuses `role` and any other field the endpoint did not promise.
- The `error(status)` helper takes **no message parameter** — fixed text is the only thing that can leave, so a stack trace cannot leak by accident.
- `projectResponse` cherry-picks `id`, `status` and `amountCents`.

Stage 07 covered runtime schema construction with Zod; this module covers the API-level decisions around it.

## 5. Verification

[`examples/secure/tests/validation.test.ts`](../examples/secure/tests/validation.test.ts) checks the status codes, unexpected fields, response projection and generic errors. The vulnerable tests show all four mistakes succeeding.

**Key takeaways:** validate method, media type, size and fields; use precise status codes; project responses; make leaking errors impossible by construction.

Diagram: [02 — Validation](../diagrams/02-validation.md). Sources: [OWASP REST Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html), [RFC 9110 status codes](https://www.rfc-editor.org/rfc/rfc9110#section-15.5.4).
