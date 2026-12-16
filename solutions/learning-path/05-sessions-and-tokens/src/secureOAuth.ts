/**
 * Complete solution for the Stage 05 challenge exercise.
 *
 * Sit down — here's the shape of the fix. Four things were broken: the
 * redirect was matched loosely, `state` was optional, codes were reusable and
 * unbound to a client, and the API key went into a URL. We fix each one with
 * a check that fails closed, and we keep the code small enough to read.
 */

import { createHash, randomBytes } from 'node:crypto';

interface Client {
  readonly id: string;
  readonly redirectUris: readonly string[];
}

interface PendingCode {
  readonly clientId: string;
  readonly state: string;
  readonly codeChallenge: string;
  used: boolean;
}

export function pkceChallenge(verifier: string): string {
  // S256 only. The plain method exposes the verifier in the authorization
  // request, which defeats the point.
  return createHash('sha256').update(verifier).digest('base64url');
}

export function createSecureOAuth(clients: readonly Client[]) {
  const codes = new Map<string, PendingCode>();

  function begin(input: {
    clientId: string;
    redirectUri: string;
    state: string;
    codeChallenge: string;
  }): { code: string; redirectUri: string; state: string } {
    const client = clients.find((item) => item.id === input.clientId);
    if (client === undefined) throw new Error('Unknown client');

    // Exact string comparison, not "contains" or a wildcard. RFC 9700 is
    // explicit: loose matching is how authorization codes get stolen.
    if (!client.redirectUris.includes(input.redirectUri)) {
      throw new Error('Redirect URI not registered');
    }
    if (input.state.length < 16) throw new Error('State is required');

    const code = randomBytes(24).toString('hex');
    codes.set(code, {
      clientId: input.clientId,
      state: input.state,
      codeChallenge: input.codeChallenge,
      used: false,
    });
    return { code, redirectUri: input.redirectUri, state: input.state };
  }

  function redeem(input: {
    code: string;
    codeVerifier: string;
    clientId: string;
  }): { accessToken: string } {
    const record = codes.get(input.code);
    if (record === undefined || record.clientId !== input.clientId) {
      throw new Error('Invalid code');
    }
    if (record.used) throw new Error('Code already used');

    const computed = pkceChallenge(input.codeVerifier);
    if (computed !== record.codeChallenge) throw new Error('PKCE failed');

    // Burn before issuing. If the client retries, it must start the flow again.
    record.used = true;
    return { accessToken: 'dummy-lab-access-token' };
  }

  function apiRequest(baseUrl: string, apiKey: string) {
    // Query strings end up in browser history, proxy logs and Referer headers.
    // A header keeps the credential out of all three.
    return {
      url: baseUrl,
      headers: { Authorization: `Bearer ${apiKey}` },
    };
  }

  return { begin, redeem, apiRequest };
}
