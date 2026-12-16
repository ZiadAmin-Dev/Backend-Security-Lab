import { describe, expect, it } from 'vitest';
import { cookieIsHardened, scriptCanRead, storageFor } from '../src/browserStorage.js';

/** Where a value lives decides what an XSS payload can do with it. */
describe('browser storage decisions', () => {
  it('keeps secrets out of script-readable storage', () => {
    expect(storageFor('accessToken').kind).toBe('memory');
    expect(storageFor('refreshToken').kind).toBe('httpOnlyCookie');
    expect(scriptCanRead(storageFor('refreshToken').kind)).toBe(false);
  });

  it('allows non-secret preferences in localStorage', () => {
    expect(storageFor('theme').kind).toBe('localStorage');
    // This is fine for a theme, not for a credential.
    expect(scriptCanRead('localStorage')).toBe(true);
    expect(scriptCanRead('sessionStorage')).toBe(true);
  });

  it('requires the full set of cookie protections', () => {
    expect(cookieIsHardened('session=x; HttpOnly; Secure; SameSite=Lax; Path=/')).toBe(true);
    // Domain shares the cookie with subdomains; SameSite=None needs Secure.
    expect(cookieIsHardened('session=x; HttpOnly; Secure; SameSite=Lax; Domain=.example.test')).toBe(false);
    expect(cookieIsHardened('session=x; Secure; SameSite=Lax; Path=/')).toBe(false);
  });
});
