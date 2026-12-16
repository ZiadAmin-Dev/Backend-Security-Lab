import { describe, expect, it } from 'vitest';
import { createAuthorizationServer, pkceChallenge } from '../src/oauth.js';

/**
 * These tests are the secure integration checklist in executable form:
 * exact redirects, PKCE, single-use codes, and issuer checking.
 */
describe('OAuth authorization code with PKCE', () => {
  const server = createAuthorizationServer([
    { id: 'client-a', redirectUris: ['https://client.example.test/cb'] },
  ]);
  const verifier = 'a-verifier-that-is-long-and-random';
  const state = 'state-1234567890abcdef';

  it('accepts a registered redirect with PKCE', () => {
    const result = server.authorize({
      clientId: 'client-a',
      redirectUri: 'https://client.example.test/cb',
      state,
      codeChallenge: pkceChallenge(verifier),
      issuer: 'https://issuer.example.test',
    });
    expect(result.code.length).toBeGreaterThan(0);
    expect(result.redirectUri).toBe('https://client.example.test/cb');
  });

  it('rejects a redirect that is not exactly registered', () => {
    expect(() =>
      server.authorize({
        clientId: 'client-a',
        redirectUri: 'https://client.example.test/cb/evil',
        state,
        codeChallenge: pkceChallenge(verifier),
        issuer: 'https://issuer.example.test',
      }),
    ).toThrow('Redirect URI not registered');
  });

  it('rejects a wrong PKCE verifier and burns the code on success', () => {
    const { code } = server.authorize({
      clientId: 'client-a',
      redirectUri: 'https://client.example.test/cb',
      state,
      codeChallenge: pkceChallenge(verifier),
      issuer: 'https://issuer.example.test',
    });
    expect(() =>
      server.exchange({ code, codeVerifier: 'wrong-verifier', clientId: 'client-a' }),
    ).toThrow('PKCE verification failed');

    expect(
      server.exchange({ code, codeVerifier: verifier, clientId: 'client-a' }),
    ).toEqual({ accessToken: 'dummy-lab-access-token', scope: 'read' });
    // Replay of the same code must fail, not mint a second token.
    expect(() =>
      server.exchange({ code, codeVerifier: verifier, clientId: 'client-a' }),
    ).toThrow('Code already used');
  });

  it('detects a mix-up by comparing issuer identity', () => {
    expect(() =>
      server.assertIssuer('https://issuer.example.test', 'https://evil.example.test'),
    ).toThrow('Issuer mismatch');
  });
});
