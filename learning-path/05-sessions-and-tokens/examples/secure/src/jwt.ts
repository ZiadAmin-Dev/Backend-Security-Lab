/**
 * Signed tokens with real verification.
 *
 * Okay, this is the important one. JWT is a *format* for claims, not proof that
 * those claims are true. A token only means something after we check its
 * signature, its algorithm, its issuer, its audience, its times, and its type.
 * We use the `jose` library so the cryptography is not hand-rolled; the
 * vulnerable example shows what happens when you do it yourself.
 *
 * All keys below are dummy strings. Never use a real signing key in a lab.
 */

import { SignJWT, decodeProtectedHeader, jwtVerify } from 'jose';

const encoder = new TextEncoder();

export interface SignOptions {
  readonly subject: string;
  readonly type?: 'access' | 'id';
  readonly expiresInSeconds?: number;
  readonly notBeforeDelaySeconds?: number;
  readonly claims?: Record<string, unknown>;
}

export function createTokenService(
  issuer = 'https://issuer.example.test',
  audience = 'https://api.example.test',
) {
  // A mock key ring, standing in for a JWKS. `kid` tells us which key a token
  // claims to use; we still look it up ourselves instead of trusting the token
  // to hand us a key (that is a classic confusion attack).
  const keys = new Map<string, Uint8Array>([
    ['lab-key-1', encoder.encode('dummy-signing-secret-one-0123456789')],
  ]);
  let activeKid = 'lab-key-1';

  function rotateKey(kid: string, secret: string): void {
    // Rotation means new tokens use a new key while old keys stay available
    // for tokens that are still within their lifetime. We never overwrite a
    // key in place because that would invalidate everything at once.
    keys.set(kid, encoder.encode(secret));
    activeKid = kid;
  }

  async function sign(options: SignOptions): Promise<string> {
    const now = Math.floor(Date.now() / 1000);
    let builder = new SignJWT({ typ: options.type ?? 'access', ...options.claims })
      .setProtectedHeader({ alg: 'HS256', kid: activeKid })
      .setSubject(options.subject)
      .setIssuer(issuer)
      .setAudience(audience)
      .setIssuedAt(now)
      .setExpirationTime(now + (options.expiresInSeconds ?? 900));

    if (options.notBeforeDelaySeconds !== undefined) {
      // `nbf` says "do not accept before this time". It is part of the context
      // that makes a token valid, not decoration.
      builder = builder.setNotBefore(now + options.notBeforeDelaySeconds);
    }
    const key = keys.get(activeKid);
    if (key === undefined) throw new Error('No active signing key');
    return builder.sign(key);
  }

  async function verify(token: string, expectedType: 'access' | 'id' = 'access') {
    // Parse only the protected header first. We use it to *select* a key, not
    // to decide which algorithm is acceptable — that decision is ours.
    const header = decodeProtectedHeader(token);
    if (header.alg !== 'HS256') throw new Error('Algorithm not allowed');
    if (typeof header.kid !== 'string') throw new Error('Missing key id');
    const key = keys.get(header.kid);
    if (key === undefined) throw new Error('Unknown key id');

    // jose checks exp, nbf, iss and aud for us. Passing the expected values
    // is what turns those claims into actual checks.
    const { payload } = await jwtVerify(token, key, {
      algorithms: ['HS256'],
      issuer,
      audience,
    });
    if (payload.typ !== expectedType) throw new Error('Wrong token type');
    return payload;
  }

  return { sign, verify, rotateKey };
}
