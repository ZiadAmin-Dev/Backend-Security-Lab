/**
 * Security headers: hints to the browser, never a substitute for checks.
 *
 * `nosniff` stops a browser from reinterpreting a file as HTML. `X-Frame-Options`
 * and CSP `frame-ancestors` stop framing. HSTS tells browsers to use HTTPS
 * before they ever send a request over plain HTTP. None of these authorizes
 * anything; the server still checks identity and permissions.
 *
 * These are defence in depth. Get the server decision right first.
 */

export interface HeaderOptions {
  readonly hstsMaxAgeSeconds?: number;
  readonly frame: 'DENY' | 'SAMEORIGIN';
}

export function securityHeaders(options: HeaderOptions): Record<string, string> {
  const maxAge = options.hstsMaxAgeSeconds ?? 31_536_000; // one year
  if (maxAge < 3600) throw new Error('HSTS max-age is too short to be useful');
  return {
    // Don't let a response labelled JSON turn into executable HTML.
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': options.frame,
    // HSTS only has effect over HTTPS. Long max-age is intentional: once a
    // browser pins the site, an HTTP downgrade cannot silently strip TLS.
    'Strict-Transport-Security': `max-age=${maxAge}; includeSubDomains`,
    // Avoid leaking full URLs (with tokens in query strings) to other sites.
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  };
}

export function jsonResponse(payload: unknown): {
  readonly headers: Record<string, string>;
  readonly body: string;
} {
  // Content-Type is part of security here. Serving JSON as text/html lets a
  // browser treat the body as markup if the response ever leaks into a page.
  return {
    headers: {
      'Content-Type': 'application/json',
      ...securityHeaders({ frame: 'DENY' }),
    },
    body: JSON.stringify(payload),
  };
}

export function wouldSniff(contentType: string, body: string): boolean {
  // A model of the risk: HTML content type plus markup means the browser
  // parses markup. `nosniff` is a second line of defence, not the first.
  return /text\/html/i.test(contentType) && /<script/i.test(body);
}

export function hasNosniff(headers: Readonly<Record<string, string>>): boolean {
  return headers['X-Content-Type-Options'] === 'nosniff';
}
