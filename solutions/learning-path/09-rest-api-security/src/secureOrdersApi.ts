/**
 * Challenge solution — a repaired orders API.
 *
 * One request crosses an inventory check, a method check, authentication,
 * authorization, rate limiting, input validation, cost limits and response
 * field selection. A webhook delivery gets its own signature and replay gate.
 * No server runs and every value is fake.
 */

import { createHmac, timingSafeEqual } from 'node:crypto';

export interface Identity {
  readonly id: string;
  readonly tenantId: string;
  readonly roles: readonly string[];
  readonly authenticated: boolean;
}

export interface ApiRequest {
  readonly method: string;
  readonly route: string;
  readonly identity?: Identity;
  readonly contentType?: string;
  readonly body?: unknown;
  readonly page?: unknown;
  readonly pageSize?: unknown;
  readonly sort?: unknown;
  readonly direction?: unknown;
  readonly now: number;
}

export interface ApiResponse {
  readonly status: number;
  readonly body: Record<string, unknown>;
}

const ROUTES: Readonly<Record<string, { methods: readonly string[]; role: string }>> = {
  'GET /api/orders': { methods: ['GET'], role: 'customer' },
  'POST /api/orders/:id/refund': { methods: ['POST'], role: 'tenant-admin' },
};

const SORT_COLUMNS = { created: 'created_at', amount: 'amount_cents' } as const;

function fail(status: number): ApiResponse {
  const messages: Readonly<Record<number, string>> = {
    400: 'Invalid request', 401: 'Authentication required', 403: 'Forbidden',
    404: 'Not Found', 405: 'Method not allowed', 415: 'Unsupported media type',
    429: 'Too Many Requests',
  };
  return { status, body: { error: messages[status] ?? 'Request failed' } };
}

export function createSecureOrdersApi() {
  // Per-client token buckets. Time is supplied by the caller, so no timers.
  const tokens = new Map<string, number>();
  const last = new Map<string, number>();

  function rateAllowed(client: string, now: number, capacity: number, refillPerSecond: number): boolean {
    const elapsed = Math.max(0, now - (last.get(client) ?? now)) / 1000;
    last.set(client, now);
    const available = Math.min(capacity, (tokens.get(client) ?? capacity) + elapsed * refillPerSecond);
    if (available < 1) {
      tokens.set(client, available);
      return false;
    }
    tokens.set(client, available - 1);
    return true;
  }

  function handle(request: ApiRequest): ApiResponse {
    const definition = ROUTES[request.route];
    if (definition === undefined) return fail(404);
    if (!definition.methods.includes(request.method)) return fail(405);
    if (request.identity === undefined || !request.identity.authenticated) return fail(401);
    if (!request.identity.roles.includes(definition.role)) return fail(403);

    // One bucket per client, not one global counter.
    if (!rateAllowed(request.identity.id, request.now, 5, 1)) return fail(429);

    if (request.body !== undefined) {
      if (request.contentType !== 'application/json') return fail(415);
      if (request.body === null || typeof request.body !== 'object' || Array.isArray(request.body)) return fail(400);
      for (const key of Object.keys(request.body)) {
        if (!['note'].includes(key)) return fail(400); // no role or owner fields
      }
    }

    if (request.method === 'GET') {
      const pageSize = request.pageSize === undefined ? 20 : request.pageSize;
      const sort = request.sort === undefined ? 'created' : request.sort;
      const direction = request.direction === undefined ? 'ASC' : request.direction;
      if (typeof pageSize !== 'number' || pageSize < 1 || pageSize > 100) return fail(400);
      if (sort !== 'created' && sort !== 'amount') return fail(400);
      if (direction !== 'ASC' && direction !== 'DESC') return fail(400);
      if (pageSize * (sort === 'amount' ? 2 : 1) > 150) return fail(400);
      // Cherry-pick the response. The stored object never leaves the service.
      return { status: 200, body: { data: [{ id: 'o1', status: 'paid', amountCents: 100, orderBy: SORT_COLUMNS[sort], direction }], count: 1 } };
    }
    return { status: 200, body: { ok: true } };
  }

  return { handle };
}

export function createWebhookGate(secret: string, toleranceSeconds = 300) {
  const seen = new Set<string>();

  function receive(delivery: {
    method: string; rawBody: string; signature?: string; timestamp?: number; eventId: string;
  }, now: number): number {
    if (delivery.method !== 'POST') return 405;
    if (delivery.signature === undefined || delivery.timestamp === undefined) return 401;
    if (Math.abs(now - delivery.timestamp) > toleranceSeconds) return 401;
    const expected = createHmac('sha256', secret).update(`${delivery.timestamp}.${delivery.rawBody}`).digest('hex');
    const a = Buffer.from(delivery.signature, 'hex');
    const b = Buffer.from(expected, 'hex');
    if (a.length !== b.length || !timingSafeEqual(a, b)) return 401;
    // A repeated event is acknowledged without repeating its side effects.
    if (seen.has(delivery.eventId)) return 200;
    seen.add(delivery.eventId);
    return 200;
  }

  return { receive, processedCount: () => seen.size };
}
