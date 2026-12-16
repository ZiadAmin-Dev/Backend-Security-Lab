/**
 * CSRF: the browser sends the cookies. It does not send the user's intent.
 *
 * A state-changing request needs proof that this particular page, in this
 * session, meant it. We use a signed double-submit token: the server binds a
 * random nonce to the session with an HMAC, and the client sends it back in a
 * header or form field. Reading it from the cookie alone proves nothing —
 * browsers attach cookies automatically, which is the whole problem.
 *
 * SameSite and Fetch Metadata are useful layers. Neither replaces the token.
 */

import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export function createCsrfGuard(secret: string) {
  function issue(sessionId: string): string {
    // Fresh nonce plus a server-only key. A static value like a user id would
    // be guessable and reusable across sessions.
    const nonce = randomBytes(16).toString('hex');
    const mac = createHmac('sha256', secret).update(`${sessionId}.${nonce}`).digest('hex');
    return `${nonce}.${mac}`;
  }

  function verify(token: string | undefined, sessionId: string): boolean {
    if (token === undefined) return false;
    const parts = token.split('.');
    if (parts.length !== 2) return false;
    const nonce = parts[0] ?? '';
    const submitted = parts[1] ?? '';
    const expected = createHmac('sha256', secret).update(`${sessionId}.${nonce}`).digest('hex');

    // Constant-time comparison. A normal string comparison leaks how many
    // characters matched, which is enough to attack a MAC byte by byte.
    const a = Buffer.from(submitted, 'hex');
    const b = Buffer.from(expected, 'hex');
    return a.length === b.length && timingSafeEqual(a, b);
  }

  return { issue, verify };
}

export function isSafeMethod(method: string): boolean {
  // GET, HEAD and OPTIONS should never change state. If one does, protect it
  // like any other state-changing endpoint.
  return method === 'GET' || method === 'HEAD' || method === 'OPTIONS';
}

export function checkOrigin(origin: string | undefined, expected: string): boolean {
  // Exact equality. `.includes()` or a suffix check would accept
  // `https://good.example.evil.test` as "good.example".
  return origin === expected;
}

export function checkFetchMetadata(site: string | undefined, method: string): boolean {
  // `Sec-Fetch-Site` is a browser-provided hint, not a secret. It tells us
  // where the request came from. State changes from cross-site are refused.
  if (site === undefined) return false; // fail closed; fall back to Origin/token
  if (site === 'same-origin') return true;
  if (isSafeMethod(method)) return true;
  // Even same-site can be a sibling subdomain you do not trust. Be explicit.
  return false;
}

export function requireStateChange(
  method: string,
  token: string | undefined,
  sessionId: string,
  guard: ReturnType<typeof createCsrfGuard>,
): void {
  // One gate every handler can call. A missing or bound-to-someone-else token
  // fails the same way as a forged one.
  if (isSafeMethod(method)) return;
  if (!guard.verify(token, sessionId)) throw new Error('CSRF check failed');
}
