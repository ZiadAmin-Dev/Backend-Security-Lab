/**
 * A URL string is a claim about a destination, not the destination itself.
 * We parse it with one standards-compliant parser, reject the shapes where
 * parsers disagree, keep only the scheme/host/port, and build the request
 * ourselves. The caller's path and query never reach the next hop.
 *
 * The address check lives in addressPolicy.ts — a pretty hostname still has
 * to resolve somewhere acceptable.
 */

export interface Destination {
  scheme: 'http' | 'https';
  host: string;
  port: number;
}

const ALLOWED_SCHEMES = new Set(['http:', 'https:']);

export function parseDestination(raw: string): Destination {
  if (raw.length === 0 || raw.length > 2048) throw new Error('Bad URL length');
  // A raw backslash, space, control character or fragment is where WHATWG and
  // RFC 3986 readers part ways. `http://example.com\@evil.com/` is the classic:
  // one parser sees example.com, another sees evil.com as the host.
  if (/[\u0000-\u0020\\#]/.test(raw)) throw new Error('Ambiguous URL characters');

  const schemeMatch = /^([a-z][a-z0-9+.-]*):\/\//i.exec(raw);
  if (schemeMatch === null) throw new Error('Scheme is required');
  if (!ALLOWED_SCHEMES.has(`${schemeMatch[1]!.toLowerCase()}:`)) throw new Error('Scheme is not allowed');
  const authority = raw.slice(schemeMatch[0].length).split(/[/?]/, 1)[0] ?? '';
  // Percent encoding or a backslash hides the host from a string filter.
  // Userinfo (@) is caught by the URL parser check below, where it is named.
  if (authority === '' || /[%\\]/.test(authority)) throw new Error('Authority carries a trick');

  const url = new URL(raw);
  if (!ALLOWED_SCHEMES.has(url.protocol)) throw new Error('Scheme is not allowed');
  if (url.username !== '' || url.password !== '') throw new Error('Userinfo is not allowed');

  let host = url.hostname;
  if (host.startsWith('[') && host.endsWith(']')) host = host.slice(1, -1);
  if (host === '' || host.endsWith('.')) throw new Error('Bad hostname');
  host = host.toLowerCase();

  const port = url.port === '' ? (url.protocol === 'https:' ? 443 : 80) : Number(url.port);
  // An allowlist of ports is quieter than a blocklist of "bad" ones. In this
  // lab only the defaults are permitted; a real service extends this list.
  if (url.protocol === 'https:' ? port !== 443 : port !== 80) {
    throw new Error('Port is not allowed');
  }
  return { scheme: url.protocol === 'https:' ? 'https' : 'http', host, port };
}

/** Rebuild the request from validated parts; never reuse the caller's URL. */
export function buildRequestUrl(destination: Destination, fixedPath: string = '/'): string {
  if (!fixedPath.startsWith('/') || fixedPath.includes('\\') || fixedPath.includes('//')) {
    throw new Error('Path must be a server-owned, single-slash path');
  }
  return `${destination.scheme}://${destination.host}:${destination.port}${fixedPath}`;
}
