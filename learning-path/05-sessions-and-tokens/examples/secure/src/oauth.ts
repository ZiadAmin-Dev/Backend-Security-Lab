/**
 * OAuth 2.0 authorization code flow with PKCE.
 *
 * Come over here and look at this with me. OAuth is an *authorization*
 * framework — it does not tell you who the user is. Our job in this module is
 * to hand out a short-lived code, bind it to the exact client and browser
 * session, and exchange it once for a token. RFC 9700 is the current best
 * practice reference; the vulnerable example shows the old, broken habits.
 */

import { createHash, randomBytes } from 'node:crypto';

interface Client {
  readonly id: string;
  readonly redirectUris: readonly string[];
}

interface PendingCode {
  readonly clientId: string;
  readonly redirectUri: string;
  readonly state: string;
  readonly codeChallenge: string;
  readonly issuer: string;
  used: boolean;
}

export function createAuthorizationServer(clients: readonly Client[]) {
  const codes = new Map<string, PendingCode>();

  function authorize(input: {
    clientId: string;
    redirectUri: string;
    state: string;
    codeChallenge: string;
    issuer: string;
  }): { code: string; redirectUri: string; state: string } {
    const client = clients.find((item) => item.id === input.clientId);
    if (client === undefined) throw new Error('Unknown client');

    // Exact string matching, not a wildcard or "starts with" check. RFC 9700
    // is explicit about this: loose matching lets an attacker steal the code.
    if (!client.redirectUris.includes(input.redirectUri)) {
      throw new Error('Redirect URI not registered');
    }
    if (input.state.length < 16) throw new Error('State is missing or too short');

    const code = randomBytes(24).toString('hex');
    codes.set(code, {
      clientId: input.clientId,
      redirectUri: input.redirectUri,
      state: input.state,
      codeChallenge: input.codeChallenge,
      issuer: input.issuer,
      used: false,
    });
    return { code, redirectUri: input.redirectUri, state: input.state };
  }

  function exchange(input: {
    code: string;
    codeVerifier: string;
    clientId: string;
  }): { accessToken: string; scope: string } {
    const record = codes.get(input.code);
    if (record === undefined) throw new Error('Unknown code');
    if (record.clientId !== input.clientId) throw new Error('Client mismatch');
    if (record.used) throw new Error('Code already used');

    // S256: hash the verifier the client kept secret and compare it to the
    // challenge we stored at authorization time. This binds the code to the
    // browser that started the flow.
    const computed = createHash('sha256').update(input.codeVerifier).digest('base64url');
    if (computed !== record.codeChallenge) throw new Error('PKCE verification failed');

    // Burn the code before issuing anything. A reusable code is a replay bug.
    record.used = true;
    return { accessToken: 'dummy-lab-access-token', scope: 'read' };
  }

  function assertIssuer(expected: string, received: string): void {
    // Mix-up defence: if a client talks to more than one authorization server,
    // it must check that the response came from the one it expected. Storing
    // only the authorization URL is not enough; store the issuer identity.
    if (expected !== received) throw new Error('Issuer mismatch');
  }

  return { authorize, exchange, assertIssuer };
}

export function pkceChallenge(verifier: string): string {
  // Helper for the lab client. Use S256; the plain method exposes the verifier.
  return createHash('sha256').update(verifier).digest('base64url');
}
