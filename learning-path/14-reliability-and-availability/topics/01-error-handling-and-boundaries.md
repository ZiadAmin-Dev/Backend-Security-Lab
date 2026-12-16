# 01 — Error Handling and Boundaries

## 1. The problem

A request fails. The API answers with a 500 and this body:

```json
{
  "message": "connect ECONNREFUSED 127.0.0.1:5432",
  "stack": "Error: ...\n at PaymentRepository.charge (/app/src/payments/repo.ts:42:19)",
  "sql": "SELECT * FROM cards WHERE token = 'dummy-token-abc'"
}
```

The attacker did not need an exploit. The error told them the framework, a file path, an internal host and port, and the shape of a database query. OWASP's [Error Handling Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html) calls this out directly: unhandled errors assist the reconnaissance phase by revealing technical details.

The opposite mistake is just as common: catch everything, return `{"error":"ok"}` or nothing at all, and log nothing. Now the operator cannot investigate and the caller cannot correlate the failure with a support ticket.

## 2. The concept

### Three kinds of error

- **Domain errors** are expected business outcomes: invalid input, insufficient stock, duplicate operation. They are safe to translate into a specific 4xx message.
- **Application errors** are bugs in your code: a violated invariant, a failed assertion. Callers get a generic 500; operators get the detail.
- **Infrastructure errors** come from dependencies: database down, network timeout, provider 503. Callers get a generic 503 or 500; operators get the dependency name and timing, but never credentials.

The boundary is where you decide which one the client sees. Translation is a deliberate mapping, not a `catch` that forwards whatever arrived.

### What the client should see

Use a stable problem document with a correlation ID. [RFC 9457 (Problem Details for HTTP APIs)](https://www.rfc-editor.org/rfc/rfc9457.html) defines a format for this; you do not have to adopt the exact media type to adopt the idea. Keep the message fixed for a class of failures so it cannot leak attacker-supplied text:

```json
{
  "type": "about:blank",
  "title": "Internal Server Error",
  "status": 500,
  "detail": "An unexpected error occurred. Quote the correlation ID.",
  "correlationId": "c-7f3a"
}
```

The correlation ID is generated at the edge and included in both the response and the internal log. It is an identifier, not a secret — but it must not be derived from user input, or a caller could poison your logs.

### What the operator should see

Internal diagnostics can include the real message, stack, SQL statement shape, dependency, and timing. Write them to structured logs with the same correlation ID. Redact secrets: a stack trace is fine internally, but an error message that embeds an API token is not. Never log a raw request body that contains credentials.

### Fail-open vs. fail-closed

A **fail-closed** decision denies when it cannot be made: an authorization check that throws must deny, a validation step that times out must reject. A **fail-open** decision continues with reduced function when the safe answer is known: a recommendation service that cannot reach its model may return an empty list, and a page may serve cached content when the database is unavailable.

The rule is simple: fail closed whenever the failure could grant access, authority, or an unearned benefit. Fail open only where you can name the safe degraded behavior and have documented it. "It probably would have been fine" is not a design.

### Cleanup on every path

A lock, a transaction, a file handle, or a lease acquired before a call must be released on success *and* failure. Use `try/finally` (or `using`/`Symbol.dispose`) so an exception cannot leave resources held. This is a reliability control with security value: leaked locks become denial of service.

## 3. Vulnerable code

```ts
// VULNERABLE — teaching example only
export function handle(action: () => unknown): { status: number; body: unknown } {
  try {
    return { status: 200, body: action() };
  } catch (error) {
    const err = error as Error & { sql?: string };
    // The caught object goes straight to the client — stack, SQL and all.
    return {
      status: 500,
      body: { message: err.message, stack: err.stack, sql: err.sql },
    };
  }
}
```

If `action()` throws while holding a lock, the lock is never released either. One request leaks information; the next ones wait forever.

## 4. Secure solution

```ts
// SECURE — teaching example
export class DomainError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export interface PublicProblem {
  title: string;
  status: number;
  detail: string;
  correlationId: string;
}

export function translate(error: unknown, correlationId: string):
  { status: number; body: PublicProblem; internal: object } {

  if (error instanceof DomainError) {
    return {
      status: error.status,
      body: {
        title: "Bad Request",
        status: error.status,
        detail: error.message, // a known, safe domain message
        correlationId,
      },
      internal: { correlationId, message: error.message },
    };
  }

  return {
    status: 500,
    body: {
      title: "Internal Server Error",
      status: 500,
      detail: "An unexpected error occurred. Quote the correlation ID.",
      correlationId,
    },
    // Detail stays on our side of the boundary.
    internal: { correlationId, message: String(error), stack: (error as Error).stack },
  };
}
```

The response has a fixed shape and a fixed message for unexpected errors. The `internal` object never leaves the process. Domain messages are safe because your code authored them — never interpolate raw exception text into a 4xx response either, since that text may contain user input.

For cleanup, structure the operation so the release cannot be skipped:

```ts
const lease = await acquireLease(key);
try {
  return await useLease(lease);
} finally {
  await lease.release();
}
```

## 5. Verification

The [error exposure lab](../examples/error-exposure/README.md) throws an error carrying a fake SQL statement and a dummy token. The vulnerable version returns both to the client. The secure tests assert that neither appears in the response, that a correlation ID is present, and that internal diagnostics still contain the detail.

```bash
npm install
npm test
```

These tests prove the mapping rules for the error shapes we wrote. They do not prove that every framework hook routes errors through this mapper — an uncaught rejection in a background job can still print a stack somewhere. Inventory each entry point, including webhook handlers and timers.

### Key takeaways

- Classify errors as domain, application, or infrastructure and map each at the boundary.
- Clients get generic, fixed messages and a correlation ID; operators get structured detail with the same ID.
- Fail closed for authorization and validation; fail open only with a named, documented degraded behavior.
- Release acquired resources in `finally` so failures do not leak locks or handles.
- Redact secrets from internal logs too, not only from responses.

### References

- [OWASP Error Handling Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html) — generic response, server-side logging, and 4xx vs. 5xx guidance.
- [RFC 9457: Problem Details for HTTP APIs](https://www.rfc-editor.org/rfc/rfc9457.html).
