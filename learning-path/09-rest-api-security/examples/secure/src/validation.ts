/**
 * API validation: say no early, and say it the same way every time.
 *
 * A request carries several claims â€” its method, content type, size and body.
 * Each gets checked at the boundary. The response is a projection too: return
 * the fields this endpoint promises, not the stored record with everything in
 * it. Stage 07 covered schema details; this module covers the API-level rules.
 *
 * Errors are generic. A stack trace or parser message is useful to you and a
 * map of your internals to whoever is probing the endpoint.
 */

export interface ApiRequest {
  readonly method: string;
  readonly contentType?: string;
  readonly body?: unknown;
}

export interface ApiResponse {
  readonly status: number;
  readonly body: { readonly error?: string; readonly data?: unknown };
}

const ALLOWED_METHODS = new Set(['GET', 'POST', 'PUT', 'DELETE']);
const MAX_BODY_BYTES = 4096;
const ALLOWED_FIELDS = new Set(['term', 'status']);

export function validateRequest(request: ApiRequest): ApiResponse | null {
  // 405 for a verb the endpoint does not support. Verb tampering is a real
  // way to reach admin code hidden behind a different method.
  if (!ALLOWED_METHODS.has(request.method)) return error(405);
  if (request.body !== undefined) {
    // 415, not 400: the media type is the problem. Never guess a parser from
    // the bytes â€” that is how XXE and content-type confusion start.
    if (request.contentType !== 'application/json') return error(415);
    const size = Buffer.byteLength(JSON.stringify(request.body) ?? '', 'utf8');
    if (size > MAX_BODY_BYTES) return error(413);
  }
  if (request.body !== undefined && !isAllowedBody(request.body)) {
    return error(400);
  }
  return null; // valid: the handler continues
}

function isAllowedBody(body: unknown): boolean {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) return false;
  for (const [key, value] of Object.entries(body)) {
    // Strict allowlist: an unexpected field, including `role`, is refused.
    if (!ALLOWED_FIELDS.has(key)) return false;
    if (typeof value !== 'string' || value.length > 100) return false;
  }
  return true;
}

export function projectResponse(record: Record<string, unknown>): Record<string, unknown> {
  // Cherry-pick. A new secret column must not become a public API field just
  // because somebody added it to the database row.
  return {
    id: record['id'],
    status: record['status'],
    amountCents: record['amountCents'],
  };
}

const MESSAGES: Readonly<Record<number, string>> = {
  400: 'Invalid request',
  401: 'Authentication required',
  403: 'Forbidden',
  404: 'Not Found',
  405: 'Method not allowed',
  413: 'Payload too large',
  415: 'Unsupported media type',
  429: 'Too Many Requests',
  500: 'Request failed',
};

export function error(status: number): ApiResponse {
  // Only fixed messages can get out. A caller cannot accidentally pass a
  // stack trace or parser detail into the response â€” there is no parameter.
  return { status, body: { error: MESSAGES[status] ?? 'Request failed' } };
}

export function requiresAuth(status: number): boolean {
  // 401 means "who are you?"; 403 means "you may not do this". Returning
  // 200 with an empty body leaves the client unable to tell them apart.
  return status === 401;
}

