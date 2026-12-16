import { describe, expect, it } from 'vitest';
import { createSecureOAuth, pkceChallenge } from '../src/secureOAuth.js';

/**
 * These tests are the checklist from the exercise in executable form. Each
 * one fails against the broken handler and passes against this solution.
 */
describe('Stage 05 challenge solution', () => {
  const oauth = createSecureOAuth([
    { id: 'client-a', redirectUris: ['https://client.example.test/cb'] },
  ]);
  const verifier = 'a-long-random-verifier';
  const state = 'state-1234567890abcdef';

  function begin(redirectUri = 'https://client.example.test/cb', suppliedState = state) {
    return oauth.begin({
      clientId: 'client-a',
      redirectUri,
      state: suppliedState,
      codeChallenge: pkceChallenge(verifier),
    });
  }

  it('rejects a redirect that is not exactly registered', () => {
    expect(() => begin('https://attacker.test/?next=https://client.example.test/cb')).toThrow(
      'Redirect URI not registered',
    );
  });

  it('requires state', () => {
    expect(() => begin('https://client.example.test/cb', '')).toThrow('State is required');
  });

  it('requires PKCE and burns the code', () => {
    const { code } = begin();
    expect(() =>
      oauth.redeem({ code, codeVerifier: 'wrong', clientId: 'client-a' }),
    ).toThrow('PKCE failed');

    expect(oauth.redeem({ code, codeVerifier: verifier, clientId: 'client-a' })).toEqual({
      accessToken: 'dummy-lab-access-token',
    });
    expect(() =>
      oauth.redeem({ code, codeVerifier: verifier, clientId: 'client-a' }),
    ).toThrow('Code already used');
  });

  it('keeps the API key out of the URL', () => {
    const request = oauth.apiRequest('https://api.example.test/data', 'lab_key');
    expect(request.url).not.toContain('lab_key');
    expect(request.headers.Authorization).toBe('Bearer lab_key');
  });
});
