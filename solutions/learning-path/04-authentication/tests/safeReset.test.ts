import { describe, expect, it } from 'vitest';
import { createResetService } from '../src/safeReset.js';

describe('Stage 04 challenge solution', () => {
  it('does not reveal whether an email exists', () => {
    const service = createResetService();
    const known = service.requestReset('user@example.test');
    const unknown = service.requestReset('nobody@example.test');
    expect(unknown).toEqual({ ok: true });
    expect(unknown.token).toBeUndefined();
    expect(known.token).toBeDefined();
  });

  it('stores a hash rather than the token', () => {
    const service = createResetService();
    const { token } = service.requestReset('user@example.test');
    expect(token).toBeDefined();
    const stored = service.readResets()['user@example.test'];
    expect(stored?.tokenHash).not.toBe(token);
    expect(stored?.tokenHash).toMatch(/^[0-9a-f]{64}$/);
  });

  it('allows one use and rejects replay', () => {
    const service = createResetService();
    const { token } = service.requestReset('user@example.test');
    expect(service.completeReset('user@example.test', token ?? '')).toEqual({
      ok: true,
    });
    expect(service.completeReset('user@example.test', token ?? '')).toEqual({
      ok: false,
    });
  });

  it('rejects an expired token', () => {
    let time = 1_000_000;
    const service = createResetService({ now: () => time, ttlMs: 1000 });
    const { token } = service.requestReset('user@example.test');
    time += 1001;
    expect(service.completeReset('user@example.test', token ?? '')).toEqual({
      ok: false,
    });
  });
});
