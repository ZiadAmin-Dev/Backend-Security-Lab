/**
 * WebSockets keep a connection open, so the handshake is not the only control.
 *
 * Browsers attach cookies to a WebSocket upgrade, which makes Cross-Site
 * WebSocket Hijacking possible: a malicious page opens a connection and the
 * server sees a valid session. Check the Origin allowlist, use WSS, keep tokens
 * out of the URL, and authorize each message — not just the connection.
 */

export type TransportScheme = 'ws' | 'wss';

export interface UpgradeContext {
  readonly scheme: TransportScheme;
  readonly origin?: string;
  readonly sessionValid: boolean;
  readonly tokenInUrl: boolean;
}

const TRUSTED_ORIGINS = new Set(['https://app.example.test']);

export function allowUpgrade(context: UpgradeContext): boolean {
  // Plain ws:// can be read and modified in transit. No exception for dev in
  // this module: production behaviour should be the default.
  if (context.scheme !== 'wss') return false;
  // Exact allowlist. A suffix check would accept an attacker's lookalike host.
  if (context.origin === undefined || !TRUSTED_ORIGINS.has(context.origin)) return false;
  // A token in a query string lands in access logs and Referer headers.
  if (context.tokenInUrl) return false;
  return context.sessionValid;
}

export function authorizeMessage(
  identity: { readonly roles: readonly string[] },
  action: 'subscribe' | 'delete',
): boolean {
  // A connection being authenticated does not make every action on it lawful.
  return action === 'subscribe'
    ? identity.roles.includes('reader')
    : identity.roles.includes('admin');
}

export const MAX_PAYLOAD_BYTES = 64 * 1024;

export function withinPayloadLimit(bytes: number): boolean {
  // A stream can carry many messages. Bound each one, then rate-limit the
  // stream itself — see rateLimits.ts for the general pattern.
  return bytes > 0 && bytes <= MAX_PAYLOAD_BYTES;
}

export function shouldCloseOnLogout(activeSession: string, loggedOutSession: string): boolean {
  // Connections outlive page loads. Logout must close them immediately.
  return activeSession === loggedOutSession;
}
