# 04 — Resilience and Retry Storms

## 1. The problem

A database starts returning errors under load. Every caller retries three times, immediately. Five service layers each retry three times, so the original failure is multiplied into 3⁵ = 243 attempts at the database. It cannot recover because the retries keep it overloaded. What looked like a small transient fault becomes a sustained outage.

AWS's [timeouts, retries, and backoff with jitter](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/) article gives this exact example and calls retries "selfish": they spend more of the server's time to raise one caller's chance of success.

## 2. The concept

### Retry only what can succeed

Client errors (4xx) generally should not be retried with the same request; server errors (5xx) and transient network failures might succeed later. Eventual consistency blurs the line, so choose deliberately. Never retry a call with side effects unless the operation is idempotent — [Stage 13](../../13-business-logic-security/README.md) covers idempotency keys.

### Backoff with jitter

**Backoff** increases the wait between attempts, usually exponentially and capped at a maximum. **Jitter** adds randomness so callers do not all retry at the same instant. Without jitter, a synchronized fleet produces a new spike at every retry interval. AWS recommends capping attempts as well: a capped exponential backoff with no attempt limit still produces a steady stream of retries.

A deterministic version of full jitter looks like `wait = random(0, min(cap, base * 2^attempt))`. Inject the random source so tests can reproduce it.

### Circuit breaker

A circuit breaker stops calling a dependency that is likely to fail. The [Azure Circuit Breaker pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker) describes three states:

- **Closed** — calls flow normally; failures are counted.
- **Open** — calls fail immediately without touching the dependency; a timer runs.
- **Half-open** — a limited number of trial calls pass through. Success closes the circuit; failure reopens it.

The point is not just speed. Failing fast avoids holding sockets, threads, and connection-pool slots while waiting for a call that will not succeed. The Azure guidance notes that blocked requests can exhaust resources and affect unrelated parts of the system.

Circuit breakers add state and can delay recovery if the open period is too long, so they need monitoring and a sensible cooldown. AWS notes that limiting retries locally (for example with a token bucket) is another way to control amplification; a circuit breaker is not mandatory for every dependency.

### Backpressure and graceful degradation

**Backpressure** means telling producers to slow down when a consumer is saturated — reject, shed load, or block with a bounded wait rather than queueing without limit. **Graceful degradation** means keeping a reduced but useful function: serve cached data, disable a nonessential feature, or return a "temporarily unavailable" message instead of failing the whole request. Both reduce cascading failure, which the [OWASP DoS cheat sheet](https://cheatsheetseries.owasp.org/cheatsheets/Denial_of_Service_Cheat_Sheet.html) lists as a design goal.

Dependency isolation follows: one failing dependency should not consume the resources needed by unrelated endpoints. Separate pools or gates per dependency keep the blast radius small.

## 3. Vulnerable code

```ts
// VULNERABLE — teaching example only
export async function retryImmediately<T>(call: () => Promise<T>): Promise<T> {
  let last: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try { return await call(); }
    catch (error) { last = error; } // straight back into the failing dependency
  }
  throw last;
}
```

Fifty callers using this helper against a failing dependency produce 150 calls, with no delay and no memory of previous failures. The pattern is even worse when layered across services.

## 4. Secure solution

```ts
// SECURE — teaching example
export interface RetryOptions {
  maxAttempts: number;
  baseDelayMs: number;
  maxDelayMs: number;
  jitter: () => number; // injected so tests are deterministic
}

export async function retryWithBackoff<T>(
  call: () => Promise<T>,
  opts: RetryOptions,
  sleep: (ms: number) => Promise<void>
): Promise<T> {
  let last: unknown;
  for (let attempt = 0; attempt < opts.maxAttempts; attempt++) {
    try { return await call(); }
    catch (error) {
      last = error;
      if (attempt === opts.maxAttempts - 1) break;
      const ceiling = Math.min(opts.maxDelayMs, opts.baseDelayMs * 2 ** attempt);
      await sleep(Math.floor(opts.jitter() * ceiling));
    }
  }
  throw last;
}
```

The circuit breaker tracks failure state around the call:

```ts
export class CircuitBreaker {
  private state: "closed" | "open" | "half-open" = "closed";
  private failures = 0;
  private openedAt = 0;

  constructor(
    private readonly threshold: number,
    private readonly cooldownMs: number,
    private readonly now: () => number
  ) {}

  async run<T>(call: () => Promise<T>): Promise<T> {
    if (this.state === "open") {
      if (this.now() - this.openedAt < this.cooldownMs) {
        throw new Error("circuit open");
      }
      this.state = "half-open";
    }
    try {
      const result = await call();
      this.failures = 0;
      if (this.state === "half-open") this.state = "closed";
      return result;
    } catch (error) {
      this.failures += 1;
      if (this.state === "half-open" || this.failures >= this.threshold) {
        this.state = "open";
        this.openedAt = this.now();
      }
      throw error;
    }
  }

  get status(): string { return this.state; }
}
```

In production the state should be shared across instances if you want a fleet-wide circuit, and the service should expose state changes to monitoring.

## 5. Verification

The [retry storms lab](../examples/retry-storms/README.md) counts dependency calls for naive retries, asserts that backoff delays increase and respect the cap, uses an injected jitter source to show callers spread out, and walks the circuit through closed → open → half-open → closed with an injected clock.

```bash
npm install
npm test
```

The tests prove the control logic in isolation. They do not prove that a real dependency recovers faster, that a fleet-wide circuit stays consistent, or that jitter is statistically effective at scale. Those require load testing and production metrics.

### Key takeaways

- Retry only transient failures, and only idempotent operations.
- Cap attempts, use exponential backoff, cap the delay, and add jitter.
- A circuit breaker fails fast so blocked requests do not exhaust resources.
- Backpressure rejects or sheds work instead of queueing without a bound.
- Degrade gracefully and isolate dependencies so one failure stays local.

### References

- [AWS Builder Center — Timeouts, retries, and backoff with jitter](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/) (published 5 December 2019).
- [Azure Architecture Center — Circuit Breaker pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker).
- [OWASP Denial of Service Cheat Sheet — Software design concepts](https://cheatsheetseries.owasp.org/cheatsheets/Denial_of_Service_Cheat_Sheet.html) — graceful degradation and single points of failure.
