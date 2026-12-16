/**
 * CORS is a browser read policy. It is not authentication or authorization.
 *
 * The browser uses these headers to decide whether *JavaScript* may read a
 * cross-origin response. `curl`, a server, or a bot ignores them completely —
 * so the request may still have been processed and changed state even when
 * the browser hides the response. The server must authorize on its own.
 *
 * Reflecting an arbitrary Origin, or combining credentials with `*`, is the
 * classic misconfiguration. An explicit origin needs `Vary: Origin` so caches
 * do not serve one origin's response to another.
 */

export interface CorsRequest {
  readonly origin?: string;
  readonly method: string;
  readonly requestedHeaders?: readonly string[];
}

const SAFE_HEADERS = new Set(['content-type', 'x-request-id', 'x-csrf-token']);

export function createCorsPolicy(allowedOrigins: readonly string[], credentials: boolean) {
  function headers(request: CorsRequest): Record<string, string> {
    const result: Record<string, string> = {};
    const origin = request.origin;
    // Unknown or missing origin: no CORS headers at all. The browser will
    // block the *read*, but the server still decides separately what to do.
    if (origin === undefined || !allowedOrigins.includes(origin)) return result;

    // With credentials, `*` is invalid in every browser. Send the exact origin.
    result['Access-Control-Allow-Origin'] = credentials ? origin : '*';
    // The response depends on Origin, so caches must keep them separate.
    result['Vary'] = 'Origin';
    if (credentials) result['Access-Control-Allow-Credentials'] = 'true';

    if (request.method === 'OPTIONS') {
      result['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
      // Reflect only known headers. `*` is not allowed with credentials.
      const allowed = (request.requestedHeaders ?? [])
        .filter((name) => SAFE_HEADERS.has(name.toLowerCase()));
      result['Access-Control-Allow-Headers'] = allowed.join(', ');
    }
    return result;
  }
  return { headers };
}

export function browserWouldRead(
  responseHeaders: Readonly<Record<string, string>>,
  credentialsUsed: boolean,
): boolean {
  // A model of the browser decision. Notice it says nothing about whether the
  // server accepted the request — that answer lives in the server's logs.
  const allowOrigin = responseHeaders['Access-Control-Allow-Origin'];
  if (allowOrigin === undefined) return false;
  if (credentialsUsed) {
    return allowOrigin !== '*' && responseHeaders['Access-Control-Allow-Credentials'] === 'true';
  }
  return true;
}

export function nonBrowserClientSeesBody(): boolean {
  // CORS is enforced by browsers, not by servers. Any other client reads the
  // response normally. This is why CORS can never be an access control gate.
  return true;
}
