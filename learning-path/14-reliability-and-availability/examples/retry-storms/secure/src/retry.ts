// SECURE — teaching example. Capped attempts, backoff, jitter, and a breaker.
export interface RetryOptions {
  maxAttempts: number;
  baseDelayMs: number;
  maxDelayMs: number;
  jitter: () => number; // injected so tests can be deterministic
}

export async function retryWithBackoff<T>(
  call: () => Promise<T>,
  opts: RetryOptions,
  sleep: (ms: number) => Promise<void>
): Promise<T> {
  let last: unknown;
  for (let attempt = 0; attempt < opts.maxAttempts; attempt++) {
    try {
      return await call();
    } catch (error) {
      last = error;
      if (attempt === opts.maxAttempts - 1) break;

      const ceiling = Math.min(opts.maxDelayMs, opts.baseDelayMs * 2 ** attempt);
      // Full jitter: spread callers across the whole window instead of
      // synchronising them at a single retry instant.
      await sleep(Math.floor(opts.jitter() * ceiling));
    }
  }
  throw last;
}

export type BreakerState = "closed" | "open" | "half-open";

export class CircuitBreaker {
  private state: BreakerState = "closed";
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
      // A failed trial call reopens the circuit immediately.
      if (this.state === "half-open" || this.failures >= this.threshold) {
        this.state = "open";
        this.openedAt = this.now();
      }
      throw error;
    }
  }

  get status(): BreakerState {
    return this.state;
  }
}
