# Exercises — Stage 14

Work from these starters. Do not open the solutions until you have tried each one. Reference answers with complete corrected code, tests, verification results, and limitations are in [solutions/learning-path/14-reliability-and-availability](../../../solutions/learning-path/14-reliability-and-availability/README.md).

For every exercise, write the expected failure behavior before the implementation.

## Exercise 1 — Problem details with redaction

Implement:

```ts
export function toProblem(
  error: unknown,
  correlationId: string
): { status: number; body: object; log: object };
```

Requirements:

- Unexpected errors produce a fixed 500 body with `type`, `title`, `status`, `detail`, and `correlationId`. Never include stack, SQL, or attacker-controlled exception text.
- Known client errors (`AppError` with status 400–499) get a safe public detail.
- The internal `log` keeps the diagnostic detail but redacts patterns like `token=...`, `apiKey=...`, and `password=...`.

Ask yourself: what if the exception message itself contains a credential?

## Exercise 2 — Deadlines and bounded concurrency

Implement two helpers:

```ts
export async function withDeadline<T>(work: Promise<T>, ms: number): Promise<T>;
export class BoundedConcurrency {
  constructor(max: number);
  run<T>(work: () => Promise<T>): Promise<T>;
}
```

Requirements: a deadline rejects on time and clears its timer; `run` refuses work beyond `max` immediately; a throwing `work` must not hold its slot forever.

## Exercise 3 — Safe input processing

Implement:

```ts
export function validateTag(input: string): boolean;
export function parseLimitedJson(raw: string, maxBytes: number): unknown;
```

Requirements: a linear tag check capped at 64 characters; a byte-size check before `JSON.parse`; plus depth and item-count limits so a small but deeply nested body cannot create unbounded work.

## Exercise 4 — Retries behind a circuit breaker

Implement a retry helper with capped exponential backoff and injected jitter, a three-state circuit breaker with an injected clock, and a `guardedCall` that runs the retry loop *through* the breaker. Prove that an open circuit stops dependency calls and that delays stay within the cap.

## Exercise 5 — Fail-open or fail-closed?

Classify each failure and justify the choice in one sentence:

1. Authorization service is unreachable during a request to delete another user's order.
2. Recommendation service is down on a product page.
3. Input validation library throws while checking a coupon code.
4. The pricing database is unavailable during checkout.
5. A background job that sends "order shipped" email fails to reach the mail provider.
6. A feature-flag service times out on a request for a new checkout UI.

Then add a rule of thumb you would apply to a failure not on this list.
