/**
 * Rate limits bound how often and how much a caller can ask.
 *
 * A plain request counter misses expensive queries and batched operations, so
 * calls can carry a cost. A token bucket refills over time: a short burst is
 * fine, a sustained flood is not. Per-key limits stop one client starving the
 * rest, and a spending cap stops an upstream paid API turning into a bill.
 *
 * Time is passed in by the tests — no timers, no real clock, no external service.
 */

export interface Bucket {
  readonly capacity: number;
  readonly refillPerSecond: number;
}

export function createTokenBucket(bucket: Bucket) {
  let tokens = bucket.capacity;
  let last = 0;

  function allow(now: number, cost = 1): boolean {
    // Refill only for elapsed time. A caller cannot gain tokens by sending
    // requests more often; the clock is the only thing that adds them.
    const elapsed = Math.max(0, now - last) / 1000;
    last = now;
    tokens = Math.min(bucket.capacity, tokens + elapsed * bucket.refillPerSecond);
    if (tokens < cost) return false;
    tokens -= cost;
    return true;
  }

  function retryAfterSeconds(cost = 1): number {
    // A useful 429 tells the client when to come back. Never invent a value
    // smaller than one second.
    return Math.max(1, Math.ceil((cost - tokens) / bucket.refillPerSecond));
  }

  return { allow, retryAfterSeconds };
}

export function createRateLimiter(buckets: Readonly<Record<string, Bucket>>) {
  // Two levels: the bucket name is the *class* of request (read, write, SMS),
  // and each client gets its own bucket so one caller cannot starve the rest.
  const limiters = new Map<string, ReturnType<typeof createTokenBucket>>();

  function limiterFor(bucket: string, client: string): ReturnType<typeof createTokenBucket> | undefined {
    const config = buckets[bucket];
    if (config === undefined) return undefined; // unknown class: refuse, do not guess
    const key = `${bucket}:${client}`;
    let limiter = limiters.get(key);
    if (limiter === undefined) {
      limiter = createTokenBucket(config);
      limiters.set(key, limiter);
    }
    return limiter;
  }

  function allow(bucket: string, client: string, now: number, cost = 1): boolean {
    return limiterFor(bucket, client)?.allow(now, cost) ?? false;
  }

  function retryAfter(bucket: string, client: string, cost = 1): number {
    return limiterFor(bucket, client)?.retryAfterSeconds(cost) ?? 1;
  }

  return { allow, retryAfter };
}

export function withinSpendingCap(units: number, used: number, cap: number): boolean {
  // For paid integrations (SMS, email, biometrics) the limit is money, not
  // just requests. Check before the upstream call, not on the invoice.
  return used + units <= cap;
}
