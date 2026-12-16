import { describe, expect, it } from 'vitest';
import {
  isSafePatternSource,
  matchesPattern,
  normalizeText,
  requireAllowlist,
  requireByteSize,
  requireLength,
} from '../src/inputHandling.js';

/** Proof that the first hop refuses bad shapes before anyone else sees them. */
describe('input handling boundary', () => {
  it('normalizes before comparing', () => {
    // Visually identical, byte-wise different. One policy makes them equal.
    expect(normalizeText('Cafe\u0301')).toBe('Caf\u00e9');
  });

  it('accepts exact allowlist members and nothing else', () => {
    expect(requireAllowlist('created', ['created', 'amount'], 'sort')).toBe('created');
    expect(() => requireAllowlist('created; DROP', ['created', 'amount'], 'sort')).toThrow('not allowed');
  });

  it('bounds length and byte size before parsing', () => {
    expect(() => requireLength('a'.repeat(41), 40, 'name')).toThrow('too long');
    expect(() => requireByteSize({ blob: 'x'.repeat(5000) }, 4096)).toThrow('too large');
    expect(() => requireByteSize({ ok: 'small' }, 4096)).not.toThrow();
  });

  it('matches whole values against fixed patterns', () => {
    expect(matchesPattern('slug', 'order-123')).toBe(true);
    // A partial match would let the tail through. `^...$` closes that.
    expect(matchesPattern('slug', 'order-123<script>')).toBe(false);
  });

  it('refuses a pattern with catastrophic backtracking', () => {
    // We never run the bad pattern — refusing to compile it is the control.
    expect(isSafePatternSource('^(a+)+$')).toBe(false);
    expect(isSafePatternSource('^[a-z0-9-]{1,40}$')).toBe(true);
  });
});
