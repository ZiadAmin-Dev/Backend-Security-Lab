import { describe, expect, it } from 'vitest';
import { looksTrusted, redirect } from '../src/insecureRedirect.js';

/** Both targets begin with the trusted string. Neither goes there. */
describe('vulnerable redirect check (demonstration only)', () => {
  it('userinfo fools the prefix check', () => {
    const target = 'https://good.example@evil.test/';
    expect(looksTrusted(target)).toBe(true);
    expect(redirect(target)).toBe(target);
  });

  it('a lookalike subdomain fools it too', () => {
    expect(looksTrusted('https://good.example.evil.test/')).toBe(true);
  });
});
