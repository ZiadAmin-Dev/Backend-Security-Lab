import { afterEach, describe, expect, it } from 'vitest';
import { mergeSettings, register } from '../src/validation.js';

/** These tests document insecure behavior; they are not safety claims. */
describe('vulnerable TypeScript boundary (intentional weaknesses)', () => {
  afterEach(() => {
    delete (Object.prototype as Record<string, unknown>)['polluted'];
  });

  it('accepts missing fields without any error', () => {
    expect(register({})).toEqual({});
  });

  it('accepts a wrong runtime type', () => {
    expect(register({ email: 123, role: 'user' })).toEqual({
      email: 123,
      role: 'user',
    });
  });

  it('accepts a caller-supplied admin role', () => {
    const result = register({ email: 'a@example.com', role: 'admin' });
    expect(result.role).toBe('admin');
  });

  it('accepts unexpected extra fields', () => {
    const result = register({
      email: 'a@example.com',
      role: 'user',
      internal: true,
    });
    expect(result.internal).toBe(true);
  });

  it('allows prototype pollution from parsed JSON', () => {
    const payload = JSON.parse(
      '{"__proto__":{"polluted":true}}',
    ) as Record<string, unknown>;
    mergeSettings({}, payload);
    expect(({} as Record<string, unknown>)['polluted']).toBe(true);
  });
});
