import { describe, expect, it } from 'vitest';
import { accept, fail, render } from '../src/insecureValidation.js';

/** Bad method, wrong type, whole object, internal error detail. */
describe('vulnerable API validation (demonstration only)', () => {
  it('accepts a method and media type nobody intended', () => {
    expect(accept('PATCH', 'text/plain', { role: 'admin' })).toBe('accepted');
  });

  it('returns the whole stored record', () => {
    expect(render({ id: 'o1', internalNote: 'fraud review' })).toHaveProperty('internalNote');
  });

  it('hands parser detail to the client', () => {
    expect(fail('Unexpected token at char 17').error).toContain('char 17');
  });
});
