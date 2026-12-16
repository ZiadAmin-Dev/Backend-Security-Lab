/**
 * An outbound request spends four things: time, bytes, redirects and retries.
 * Leave any of them unbounded and a cheap request from one caller costs the
 * whole service. We keep one budget object so the limits are visible together.
 */

export interface Budget {
  timeoutMs: number;
  maxBytes: number;
  maxRetries: number;
  maxRedirects: number;
}

export interface Usage {
  elapsedMs: number;
  bytes: number;
  retries: number;
  redirects: number;
}

export function withinLimits(usage: Usage, budget: Budget): boolean {
  return (
    usage.elapsedMs >= 0 &&
    usage.elapsedMs <= budget.timeoutMs &&
    usage.bytes >= 0 &&
    usage.bytes <= budget.maxBytes &&
    usage.retries <= budget.maxRetries &&
    usage.redirects <= budget.maxRedirects
  );
}

/** Return how many bytes of a chunk we may keep; refuse the whole read if it overflows. */
export function allowedChunk(bytesAlreadyRead: number, chunkBytes: number, maxBytes: number): number {
  if (chunkBytes < 0) throw new Error('Negative chunk');
  return bytesAlreadyRead + chunkBytes <= maxBytes ? chunkBytes : -1;
}

const TRANSIENT_STATUSES = new Set([408, 425, 429, 500, 502, 503, 504]);

/** Retry only safe, transient failures — never a successful or rejected write. */
export function retryAllowed(method: string, status: number, attempt: number, budget: Budget): boolean {
  const idempotent = method === 'GET' || method === 'HEAD' || method === 'PUT';
  return idempotent && TRANSIENT_STATUSES.has(status) && attempt < budget.maxRetries;
}

/**
 * Exponential backoff with jitter. The random unit is injected so the test is
 * deterministic; in production it comes from a real RNG. Jitter stops a
 * recovering dependency from being hit by a synchronised retry wave.
 */
export function backoffMs(attempt: number, baseMs: number, randomUnit: number, capMs: number): number {
  if (randomUnit < 0 || randomUnit >= 1) throw new Error('randomUnit must be in [0, 1)');
  const exponential = Math.min(capMs, baseMs * 2 ** attempt);
  return Math.min(capMs, Math.floor(exponential * (0.5 + randomUnit / 2)));
}
