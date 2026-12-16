import { describe, expect, it } from 'vitest';
import { codeFor, createMfaService } from '../src/mfa.js';

/**
 * MFA is only useful if the second factor is bound to time and can't be replayed.
 * We cheat a little by computing the code in the test instead of using a phone,
 * but the security properties are the real ones.
 */
describe('MFA enrollment and verification', () => {
  const now = 10_000_000;
  const windowMs = 30_000;

  it('accepts a current code', () => {
    const mfa = createMfaService(() => now, windowMs);
    const secret = mfa.enroll('user@example.test');
    const code = codeFor(secret, Math.floor(now / windowMs));
    expect(mfa.verify('user@example.test', code)).toBe(true);
  });

  it('rejects a reused code in the same window', () => {
    const mfa = createMfaService(() => now, windowMs);
    const secret = mfa.enroll('user@example.test');
    const code = codeFor(secret, Math.floor(now / windowMs));
    expect(mfa.verify('user@example.test', code)).toBe(true);
    // Same code twice would mean a shoulder-surfer or a leaked code gets in.
    expect(mfa.verify('user@example.test', code)).toBe(false);
  });

  it('rejects a wrong code', () => {
    const mfa = createMfaService(() => now, windowMs);
    const secret = mfa.enroll('user@example.test');
    const good = codeFor(secret, Math.floor(now / windowMs));
    const bad = good === '000000' ? '111111' : '000000';
    // Derive a definitely-different value instead of hoping a constant misses.
    expect(mfa.verify('user@example.test', bad)).toBe(false);
  });
});
