/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * This is the "we'll just base64 the JSON" approach. Encoding is not signing,
 * and a signature we never check is decoration. Read each comment and imagine
 * an attacker editing the middle part of the token.
 */

export interface TokenLike {
  readonly sub: string;
  readonly typ: 'access' | 'refresh';
  readonly exp?: number;
}

export function encodeToken(payload: TokenLike): string {
  // Base64url is reversible. Anyone holding this string can read and rewrite
  // the claims, then hand it straight back to us.
  return Buffer.from(JSON.stringify(payload)).toString('base64url');
}

export function decodeToken(token: string): TokenLike {
  const parsed = JSON.parse(Buffer.from(token, 'base64url').toString('utf8'));
  // No signature check, no issuer, no audience, no algorithm allowlist, and
  // no clock check. We just trust whatever arrived.
  return parsed as TokenLike;
}

export function issueRefresh(userId: string): string {
  // A predictable refresh string is a long-lived password for an account.
  return `refresh-${userId}-fixed`;
}

export function useRefresh(token: string): boolean {
  // We don't track use at all, so replay is free. There is no rotation and no
  // family to revoke when something looks wrong.
  return token.startsWith('refresh-');
}
