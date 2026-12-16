/**
 * Cookie attributes and prefixes.
 *
 * Think of a cookie as a small note the browser carries back to us. The
 * attributes decide *who* can read it and *when* it is sent. None of them
 * authorize anything — that is still the server's job — but getting them
 * wrong makes theft and cross-site sending much easier.
 *
 * Source for the rules: MDN's Set-Cookie reference (read 16 Dec 2026).
 */

export type SameSite = 'Strict' | 'Lax' | 'None';

export interface CookieOptions {
  readonly name: string;
  readonly value: string;
  readonly secure: boolean;
  readonly httpOnly: boolean;
  readonly sameSite: SameSite;
  readonly path?: string;
  readonly domain?: string;
  readonly maxAgeSeconds?: number;
}

export function serializeCookie(options: CookieOptions): string {
  const { name, value, secure, httpOnly, sameSite } = options;

  // SameSite=None without Secure is ignored or rejected by browsers. Fail
  // loudly here instead of shipping a cookie that quietly behaves differently.
  if (sameSite === 'None' && !secure) {
    throw new Error('SameSite=None requires Secure');
  }

  // Cookie prefixes are promises enforced by the browser. __Host- is the
  // strict one: secure origin, no Domain, Path=/, and HttpOnly is a good idea.
  if (name.startsWith('__Host-')) {
    if (!secure) throw new Error('__Host- cookies require Secure');
    if (options.domain !== undefined) throw new Error('__Host- cookies must not set Domain');
    if (options.path !== '/' && options.path !== undefined) {
      throw new Error('__Host- cookies require Path=/');
    }
  }
  if (name.startsWith('__Secure-') && !secure) {
    throw new Error('__Secure- cookies require Secure');
  }

  // Keep the value boring. Newlines in a cookie can turn into header injection
  // when this string is concatenated into a response.
  if (/[\r\n;]/.test(value)) throw new Error('Invalid cookie value');

  const parts = [`${name}=${encodeURIComponent(value)}`];
  if (options.domain !== undefined) parts.push(`Domain=${options.domain}`);
  parts.push(`Path=${options.path ?? '/'}`);
  if (options.maxAgeSeconds !== undefined) {
    // A session cookie has no Max-Age. Adding one makes it persistent, which
    // survives browser restarts — a real decision, not a default.
    parts.push(`Max-Age=${options.maxAgeSeconds}`);
  }
  if (secure) parts.push('Secure');
  if (httpOnly) parts.push('HttpOnly');
  parts.push(`SameSite=${sameSite}`);
  return parts.join('; ');
}

export function parseCookieHeader(header: string): Record<string, string> {
  // Small parser for the lab. The real work is in the attributes above: this
  // just lets tests read back what the browser would send.
  const result: Record<string, string> = {};
  for (const pair of header.split(';')) {
    const index = pair.indexOf('=');
    if (index < 0) continue;
    const key = pair.slice(0, index).trim();
    result[key] = decodeURIComponent(pair.slice(index + 1).trim());
  }
  return result;
}

export function safeSessionCookie(value: string): string {
  // A reasonable default for a session cookie: host-only, HTTPS-only, hidden
  // from JavaScript, and not sent on cross-site POSTs. Notice there is no
  // Domain here, so a compromised subdomain cannot read it.
  return serializeCookie({
    name: '__Host-session',
    value,
    secure: true,
    httpOnly: true,
    sameSite: 'Lax',
    path: '/',
  });
}
