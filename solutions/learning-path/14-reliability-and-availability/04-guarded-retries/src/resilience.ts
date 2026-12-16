// SOLUTION 4 — complete corrected code for Exercise 4.
export interface RetryOptions {
  maxAttempts: number;
  baseDelayMs: number;
  maxDelayMs: number;
  jitter: () => number;
  shouldRetry?: (error: unknown) => boolean;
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
      // A circuit that is open is not a transient failure. Stop immediately.
      if (opts.shouldRetry && !opts.shouldRetry(error)) break;
      const ceiling = Math.min(opts.maxDelayMs, opts.baseDelayMs * 2 ** attempt);
      await sleep(Math.floor(opts.jitter() * ceiling));
    }
  }
  throw last;
}

export class CircuitOpenError extends Error {
  constructor() {
    super("circuit open");
    this.name = "CircuitOpenError";
  }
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
        throw new CircuitOpenError();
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

  get status(): BreakerState {
    return this.state;
  }
}

export async function guardedCall<T>(
  call: () => Promise<T>,
  breaker: CircuitBreaker,
  opts: RetryOptions,
  sleep: (ms: number) => Promise<void>
): Promise<T> {
  // Retries go through the breaker; an open circuit stops them immediately.
  return retryWithBackoff(() => breaker.run(call), {
    ...opts,
    shouldRetry: (error) => !(error instanceof CircuitOpenError),
  }, sleep);
}
