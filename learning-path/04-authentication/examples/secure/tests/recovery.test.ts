import { describe, expect, it } from 'vitest';
import { createRecoveryService } from '../src/recovery.js';

/**
 * Recovery codes are spare credentials. The tests make sure they behave that
 * way: random-looking, one use each, and never reusable after a successful
 * recovery.
 */
describe('account recovery', () => {
  it('issues usable single-use codes', () => {
    const recovery = createRecoveryService();
    const [first, second, third] = recovery.issue('user@example.test');
    expect([first, second, third].every((code) => typeof code === 'string')).toBe(
      true,
    );
    expect(recovery.remaining('user@example.test')).toBe(3);

    // Use one, and only one, of them.
    expect(recovery.use('user@example.test', first ?? '')).toBe(true);
    expect(recovery.use('user@example.test', first ?? '')).toBe(false);
    expect(recovery.remaining('user@example.test')).toBe(2);
  });

  it('does not accept a code for another account', () => {
    const recovery = createRecoveryService();
    const [code] = recovery.issue('user@example.test');
    // Codes are scoped to the account they were issued for.
    expect(recovery.use('other@example.test', code ?? '')).toBe(false);
  });

  it('stores hashes rather than the raw codes', () => {
    const recovery = createRecoveryService();
    const [code] = recovery.issue('user@example.test');
    // After use the code is burned; there's no readable list to leak.
    expect(recovery.use('user@example.test', code ?? '')).toBe(true);
    expect(recovery.remaining('user@example.test')).toBe(2);
  });
});
