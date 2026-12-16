import { describe, expect, it } from 'vitest';
import {
  decodeToken,
  encodeToken,
  issueRefresh,
  useRefresh,
} from '../src/insecureTokens.js';

/**
 * Read these as a list of things an attacker can do without any secret:
 * rewrite a token, replay a refresh value, and stay logged in indefinitely.
 */
describe('insecure token flow (intentional weaknesses)', () => {
  it('lets anyone rewrite the claims', () => {
    const token = encodeToken({ sub: 'user-1', typ: 'access' });
    const edited = Buffer.from(
      JSON.stringify({ sub: 'admin', typ: 'access' }),
    ).toString('base64url');
    // There is no signature to break, so editing the middle part just works.
    expect(edited).not.toBe(token);
    expect(decodeToken(edited).sub).toBe('admin');
  });

  it('does not check expiry or issuer at all', () => {
    const token = encodeToken({
      sub: 'user-1',
      typ: 'access',
      exp: 1, // expired decades ago
    });
    // decodeToken never looks at the clock or the issuer.
    expect(decodeToken(token).sub).toBe('user-1');
  });

  it('allows unlimited refresh replay', () => {
    const refresh = issueRefresh('user-1');
    expect(useRefresh(refresh)).toBe(true);
    expect(useRefresh(refresh)).toBe(true);
  });
});
