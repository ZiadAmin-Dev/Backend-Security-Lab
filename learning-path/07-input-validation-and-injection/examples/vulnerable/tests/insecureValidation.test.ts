import { describe, expect, it } from 'vitest';
import { acceptBody, allowRegex, looksClean, normalizeThenCompare } from '../src/insecureValidation.js';

/**
 * The crime scene for the first hop. Each test is a request that sails
 * straight through code that *looked* like it was checking something.
 */
describe('vulnerable validation (demonstration only)', () => {
  it('a type assertion accepts a privileged field', () => {
    // `as SearchInput` did nothing at runtime. The caller chose `role`.
    const input = acceptBody({ term: 'x', role: 'admin' });
    expect(input.role).toBe('admin');
  });

  it('a blocklist misses every trick except the one it knows', () => {
    expect(looksClean('<img onerror=alert(1)>')).toBe(true);
    // It folds case, but it only knows one phrase. Everything else gets in.
    expect(looksClean('<svg onload=alert(1)>')).toBe(true);
  });

  it('a caller-chosen pattern is accepted without a fight', () => {
    // We do NOT execute the catastrophic pattern — accepting it is the bug.
    expect(allowRegex('^(a+)+$').source).toBe('^(a+)+$');
  });

  it('un-normalized values compare unequal', () => {
    // Same visible text, different byte sequence. No shared policy, no match.
    expect(normalizeThenCompare('Cafe\u0301', 'Caf\u00e9')).toBe(false);
  });
});
