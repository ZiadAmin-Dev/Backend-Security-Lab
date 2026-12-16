# 02 — Timeouts and Connection Limits

## 1. The problem

A downstream service stops answering. Your handler awaits it with no deadline. The HTTP request stays open, the socket stays allocated, the connection pool slot stays checked out, and the event loop keeps a pending promise. After enough requests, every connection is occupied by a request that will never finish. A client that sends headers a few bytes at a time — a Slowloris-style pattern — can hold those slots with almost no bandwidth of its own.

This is not a parser exploit. It is ordinary code waiting without a limit. OWASP's [Denial of Service Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Denial_of_Service_Cheat_Sheet.html) describes slow HTTP attacks exactly this way: the server keeps resources stalled while waiting for missing incoming data, until the concurrent connection pool is exhausted.

## 2. The concept

A timeout is the maximum time a caller waits before giving up. You need more than one:

| Boundary | What to set | Why |
|---|---|---|
| Inbound HTTP | `headersTimeout`, `requestTimeout`, `server.timeout`, `keepAliveTimeout` | Drop idle or slow senders before they occupy a connection |
| Outbound HTTP | connect timeout and request timeout | Stop your process from waiting forever on a dependency |
| Database | `statement_timeout`, `lock_timeout`, pool acquire timeout | Bound a slow query, a blocked lock, and a full pool |
| Application work | deadline passed into the operation | Cancel expensive work cooperatively |

The Node.js [Security Best Practices](https://nodejs.org/en/learn/getting-started/security-best-practices) names these explicitly and also recommends limiting open sockets per host and in total (`agent.maxSockets`, `agent.maxTotalSockets`, `agent.maxFreeSockets`, `server.maxRequestsPerSocket`). Leaving them at defaults means `Infinity` in several places.

PostgreSQL's [client connection defaults](https://www.postgresql.org/docs/current/runtime-config-client.html) document `statement_timeout` (abort a statement that runs too long), `lock_timeout` (abort a statement waiting too long for a lock), `idle_in_transaction_session_timeout`, and `transaction_timeout`. Zero disables each one. The docs warn against setting these globally in `postgresql.conf` because that affects every session; set them per role or per application connection.

### Choosing a value

AWS's [timeouts, retries, and backoff with jitter](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/) article suggests starting from the downstream service's latency distribution and picking an acceptable false-timeout rate, then using the corresponding percentile. Too high a timeout keeps consuming resources; too low a timeout causes spurious failures and extra traffic from retries. Measure before you pick a number.

### Pools and concurrency

A connection pool is a resource boundary, not just a performance optimization. `maxSockets` caps sockets per origin; a pool with `max` connections caps checked-out clients. When all are busy, extra work must wait with a deadline or be rejected quickly. Rejecting is often safer: a caller that waits in an unbounded queue still holds its own request resources.

### Event-loop blocking

A timeout does not help if the event loop is blocked. A synchronous CPU loop, a huge JSON parse, or an unbounded `while` prevents timers from firing at all. Keep work incremental or move it off the main thread, and bound the input size so one request cannot monopolise the loop. [Topic 03](03-bounded-work-and-redos.md) covers that side.

## 3. Vulnerable code

```ts
// VULNERABLE — teaching example only
export async function callDependency(delayMs: number, sleep: (ms: number) => Promise<void>) {
  // No deadline. A slow or silent dependency owns this request forever.
  await sleep(delayMs);
  return "ok";
}
```

The lab's vulnerable `MemoryPool` also hands out connections without a maximum, so a burst of slow callers can drain it.

## 4. Secure solution

```ts
// SECURE — teaching example
export class TimeoutError extends Error {}

export async function withTimeout<T>(work: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      work,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new TimeoutError("operation timed out")), ms);
      }),
    ]);
  } finally {
    // Clear the timer or a successful fast call keeps the process alive.
    if (timer !== undefined) clearTimeout(timer);
  }
}
```

`Promise.race` does not cancel the underlying work; it stops *your* wait. For real cancellation, pass an `AbortSignal` to the client and make the work honour it. That distinction matters: a timed-out request may still be doing work on the server.

A bounded pool refuses work beyond capacity:

```ts
export class LimitedPool {
  private active = 0;
  constructor(private readonly max: number) {}

  tryAcquire(): boolean {
    if (this.active >= this.max) return false; // reject fast, do not queue forever
    this.active += 1;
    return true;
  }

  release(): void { this.active = Math.max(0, this.active - 1); }
  get inUse(): number { return this.active; }
}
```

In production, prefer the framework's own primitives: `http.Server` timeout properties for inbound traffic, an `http.Agent` with explicit socket limits for outbound traffic, and a database pool with an acquire timeout. The lab's demo server shows the configuration shape.

## 5. Verification

The [slow clients and timeouts lab](../examples/slow-clients-timeouts/README.md) uses injected timers to prove the timeout fires and the timer is cleared, and checks that the pool refuses excess work. It also inspects a small local `http.Server`'s timeout properties — a configuration check, not proof that a real slowloris client was stopped.

```bash
npm install
npm test
```

What the tests prove: the timeout decision and the concurrency gate behave as written in one process. What they do not prove: the operating system closed the socket, PostgreSQL cancelled the query, or a reverse proxy enforced the same limits. Those need integration tests against the real components and configuration review.

### Key takeaways

- Set timeouts at every boundary that can wait: inbound HTTP, outbound calls, database work, and pool acquisition.
- Use measured latency to choose values; document false-timeout expectations.
- A timed-out promise stops waiting, not necessarily the underlying work — use cancellation where it matters.
- Reject work that exceeds pool capacity instead of queueing without a deadline.
- Timers cannot fire while the event loop is blocked; bound CPU and input size too.

### References

- [Node.js Security Best Practices — Denial of Service of HTTP server](https://nodejs.org/en/learn/getting-started/security-best-practices) — Slowloris, `headersTimeout`, `requestTimeout`, socket limits.
- [Node.js HTTP documentation — `http.Server`](https://nodejs.org/api/http.html) — `headersTimeout`, `requestTimeout`, `timeout`, `keepAliveTimeout`, `maxRequestsPerSocket`.
- [PostgreSQL 19 — Client Connection Defaults](https://www.postgresql.org/docs/current/runtime-config-client.html) — `statement_timeout`, `lock_timeout`, idle timeouts.
- [OWASP Denial of Service Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Denial_of_Service_Cheat_Sheet.html) — slow HTTP attacks and rate controls.
