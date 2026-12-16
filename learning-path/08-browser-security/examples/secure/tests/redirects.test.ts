import { describe, expect, it } from 'vitest';
import { createRedirectAllowlist } from '../src/redirects.js';

const allowlist = createRedirectAllowlist([
  { key: 'home', url: 'https://good.example/' },
  { key: 'orders', url: 'https://good.example/orders' },
]);

/** Every hostile target starts with the trusted domain. Watch what happens next. */
describe('redirect allowlist', () => {
  it('maps a short key to a fixed target', () => {
    expect(allowlist.byKey('home')).toBe('https://good.example/');
    expect(allowlist.byKey('admin')).toBeNull();
  });

  it('accepts parsed URLs that match the allowlist', () => {
    expect(allowlist.redirectTo('https://good.example/orders')).toBe('https://good.example/orders');
    expect(allowlist.isAllowed('https://good.example/secret')).toBe(false);
  });

  it('rejects userinfo and lookalike hosts', () => {
    // The visible prefix is the same; the real destination is not.
    expect(allowlist.isAllowed('https://good.example@evil.test/')).toBe(false);
    expect(allowlist.isAllowed('https://good.example.evil.test/')).toBe(false);
    expect(() => allowlist.redirectTo('https://good.example@evil.test/')).toThrow('not allowed');
  });

  it('rejects non-HTTP schemes and malformed URLs', () => {
    expect(allowlist.isAllowed('javascript:alert(1)')).toBe(false);
    expect(allowlist.isAllowed('not a url')).toBe(false);
  });
});
