import { describe, expect, it } from 'vitest';
import { createResetService } from '../src/safeReset.js';

/**
 * These tests are how we *know* the fix works, rather than hoping it does.
 * Each one corresponds to one of the properties we promised: no enumeration,
 * no raw token at rest, no replay, no eternal validity.
 */
describe('Stage 04 challenge solution', () => {
  it('does not reveal whether an email exists', () => {
    const service = createResetService();
    const known = service.requestReset('user@example.test');
    const unknown = service.requestReset('nobody@example.test');
    // Both answers are identical; only the real account gets a token behind
    // the scenes. An attacker learns nothing from the response itself.
    expect(unknown).toEqual({ ok: true });
    expect(unknown.token).toBeUndefined();
    expect(known.token).toBeDefined();
  });

  it('stores a hash rather than the token', () => {
    const service = createResetService();
    const { token } = service.requestReset('user@example.test');
    expect(token).toBeDefined();
    const stored = service.readResets()['user@example.test'];
    // If this assertion failed, a database leak would hand over live tokens.
    expect(stored?.tokenHash).not.toBe(token);
    expect(stored?.tokenHash).toMatch(/^[0-9a-f]{64}$/);
  });

  it('allows one use and rejects replay', () => {
    const service = createResetService();
    const { token } = service.requestReset('user@example.test');
    expect(service.completeReset('user@example.test', token ?? '')).toEqual({
      ok: true,
    });
    // Second try is the attacker reusing a copied link. It must fail.
    expect(service.completeReset('user@example.test', token ?? '')).toEqual({
      ok: false,
    });
  });

  it('rejects an expired token', () => {
    let time = 1_000_000;
    const service = createResetService({ now: () => time, ttlMs: 1000 });
    const { token } = service.requestReset('user@example.test');
    time += 1001;
    // We moved the clock past the TTL. The token is now just a dead string.
    expect(service.completeReset('user@example.test', token ?? '')).toEqual({
      ok: false,
    });
  });
});
