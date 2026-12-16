/**
 * Challenge solution — a repaired browser-facing endpoint.
 *
 * The request crosses several boundaries: a cross-origin browser, a CSRF
 * check, a rendered page, a redirect and a storage decision. No single
 * "sanitizer" covers them, so each hop gets its own control. All values are
 * fake and no browser or server is actually contacted.
 */

import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export interface BrowserRequest {
  readonly method: string;
  readonly sessionId: string;
  readonly origin?: string;
  readonly fetchSite?: string;
  readonly csrfToken?: string;
  readonly displayName: string;
  readonly nextKey?: string;
}

export interface EndpointResponse {
  readonly status: number;
  readonly headers: Record<string, string>;
  readonly body: string;
}

const HTML: Record<string, string> = {
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
};

function encodeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => HTML[character] ?? character);
}

export function createSecureEndpoint(
  secret: string,
  allowedOrigins: readonly string[],
  redirectTargets: Readonly<Record<string, string>>,
) {
  function issueToken(sessionId: string): string {
    const nonce = randomBytes(16).toString('hex');
    const mac = createHmac('sha256', secret).update(`${sessionId}.${nonce}`).digest('hex');
    return `${nonce}.${mac}`;
  }

  function verifyToken(token: string | undefined, sessionId: string): boolean {
    if (token === undefined) return false;
    const parts = token.split('.');
    if (parts.length !== 2) return false;
    const nonce = parts[0] ?? '';
    const submitted = parts[1] ?? '';
    const expected = createHmac('sha256', secret).update(`${sessionId}.${nonce}`).digest('hex');
    const a = Buffer.from(submitted, 'hex');
    const b = Buffer.from(expected, 'hex');
    return a.length === b.length && timingSafeEqual(a, b);
  }

  function allow(request: BrowserRequest): boolean {
    const safeMethod = request.method === 'GET' || request.method === 'HEAD' || request.method === 'OPTIONS';
    if (safeMethod) return true;
    // All three signals must agree. Any one of them alone would leave a gap.
    return verifyToken(request.csrfToken, request.sessionId)
      && request.fetchSite === 'same-origin'
      && request.origin !== undefined
      && allowedOrigins.includes(request.origin);
  }

  function handle(request: BrowserRequest): EndpointResponse {
    if (!allow(request)) {
      return { status: 403, headers: {}, body: 'Forbidden' };
    }

    const nonce = randomBytes(16).toString('hex');
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Content-Security-Policy': [
        `script-src 'nonce-${nonce}'`,
        "object-src 'none'",
        "base-uri 'none'",
        "frame-ancestors 'none'",
      ].join('; '),
    };

    // CORS is a browser read decision only. The authorization above already
    // happened on the server, for every client, not just browsers.
    if (request.origin !== undefined && allowedOrigins.includes(request.origin)) {
      headers['Access-Control-Allow-Origin'] = request.origin;
      headers['Access-Control-Allow-Credentials'] = 'true';
      headers['Vary'] = 'Origin';
    }

    const target = request.nextKey === undefined ? null : redirectTargets[request.nextKey] ?? null;
    const payload = {
      greeting: `<p>Hello ${encodeHtml(request.displayName)}</p>`,
      // A token in a JSON body is readable by page script. Only the session
      // cookie (HttpOnly, set elsewhere) carries credentials.
      tokenStorage: 'httpOnlyCookie',
      next: target,
    };
    return { status: 200, headers, body: JSON.stringify(payload) };
  }

  return { issueToken, verifyToken, handle };
}
