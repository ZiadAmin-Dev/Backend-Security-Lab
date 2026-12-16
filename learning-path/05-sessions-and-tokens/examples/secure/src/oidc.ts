/**
 * OpenID Connect ID token validation.
 *
 * Quick clarification, because people mix these up constantly: OAuth 2.0
 * authorizes access to a resource; OIDC adds an identity layer on top. The ID
 * token is a signed JWT with claims *about the authentication event*. It is
 * not an access token, and we must not use it to call an API.
 *
 * The signature, issuer, audience and time checks live in `jwt.ts`. This
 * module adds the OIDC-specific `nonce` and `sub` checks.
 */

import type { createTokenService } from './jwt.js';

type TokenService = ReturnType<typeof createTokenService>;

export async function verifyIdToken(
  service: TokenService,
  token: string,
  expectedNonce: string,
) {
  // Ask for type 'id'. A caller cannot hand us an access token and have it
  // accepted as proof of who logged in — that is token substitution.
  const payload = await service.verify(token, 'id');

  // The nonce binds the ID token to the browser session that started login.
  // Without it, a replayed ID token can be dropped into another session.
  if (payload.nonce !== expectedNonce) throw new Error('Nonce mismatch');
  if (typeof payload.sub !== 'string' || payload.sub.length === 0) {
    throw new Error('Missing subject');
  }
  return payload;
}
