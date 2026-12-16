/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * No timeout, no response cap, no retry limit. One preview request can hold
 * a connection open forever or pull an unbounded body into memory.
 */

export function readForever(chunks: readonly number[]): number {
  let total = 0;
  for (const chunk of chunks) total += chunk; // no ceiling at all
  return total;
}

export function retryForever(attempt: number): boolean {
  return true; // every failure gets an immediate retry
}

export function retryNow(attempt: number): number {
  return 0; // a charge on every retry, with no backoff or jitter
}
