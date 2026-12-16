/**
 * The Host header is supplied by the client, but plenty of code treats it as
 * a fact: link builders, virtual-host routing, password-reset URLs. We accept
 * only hosts we own, only origin-form request targets, and forwarding headers
 * from proxies we actually control.
 */

const ALLOWED_PORTS = new Set(['80', '443']);
const MAX_HOST_LENGTH = 253;

function splitHostPort(value: string): { host: string; port?: string } {
  if (value.startsWith('[')) {
    const close = value.indexOf(']');
    if (close < 0) return { host: '' };
    const host = value.slice(1, close);
    const remainder = value.slice(close + 1);
    if (remainder === '') return { host };
    if (!remainder.startsWith(':')) return { host: '' };
    return { host, port: remainder.slice(1) };
  }
  const colon = value.lastIndexOf(':');
  if (colon < 0) return { host: value };
  if (value.indexOf(':') !== colon) return { host: '' }; // unbracketed IPv6
  return { host: value.slice(0, colon), port: value.slice(colon + 1) };
}

export function validateHostHeader(
  value: string | string[] | undefined,
  allowedHosts: ReadonlySet<string>,
): boolean {
  // Two Host headers means two parsers can pick different ones.
  if (typeof value !== 'string' || value.length === 0 || value.length > MAX_HOST_LENGTH) return false;
  if (/[\u0000-\u001f\u007f]/.test(value)) return false; // CR/LF injection, NUL
  if (/[@\\/?#]/.test(value)) return false; // absolute form and userinfo tricks

  const { host, port } = splitHostPort(value);
  if (host === '' || host.endsWith('.')) return false;
  if (!allowedHosts.has(host.toLowerCase())) return false;
  return port === undefined || ALLOWED_PORTS.has(port);
}

/** Origin-form only: no `GET http://evil/ HTTP/1.1`, no protocol-relative `//`. */
export function isOriginForm(target: string): boolean {
  return target.startsWith('/') && !target.startsWith('//') && !/[\u0000-\u001f\\]/.test(target);
}

/**
 * Trust X-Forwarded-For only when the socket peer is a proxy we control.
 * Walk from the right: the rightmost non-proxy entry is the real client that
 * our own proxy appended, not a value the caller invented on the left.
 */
export function trustedClientIp(
  remoteAddress: string,
  forwarded: readonly string[],
  trustedProxies: ReadonlySet<string>,
): string {
  if (!trustedProxies.has(remoteAddress)) return remoteAddress;
  for (let index = forwarded.length - 1; index >= 0; index -= 1) {
    const hop = forwarded[index]!.trim();
    if (!trustedProxies.has(hop)) return hop;
  }
  return remoteAddress;
}
