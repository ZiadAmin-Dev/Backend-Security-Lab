import { afterEach, describe, expect, it } from 'vitest';
import { z } from 'zod';
import { mergeSettings, register } from '../src/validation.js';

describe('secure TypeScript runtime boundary', () => {
  afterEach(() => {
    delete (Object.prototype as Record<string, unknown>)['polluted'];
  });

  it('accepts a valid body and derives role on the server', () => {
    expect(
      register({ email: 'a@example.com', displayName: 'Lab User' }),
    ).toEqual({ email: 'a@example.com', role: 'user', displayName: 'Lab User' });
  });

  it('rejects missing fields', () => {
    expect(() => register({})).toThrow(z.ZodError);
  });

  it('rejects a wrong runtime type', () => {
    expect(() => register({ email: 123, displayName: 'Lab User' })).toThrow(
      z.ZodError,
    );
  });

  it('rejects a malformed email', () => {
    expect(() => register({ email: 'not-an-email', displayName: 'Lab' })).toThrow(
      z.ZodError,
    );
  });

  it('rejects a caller-supplied admin role', () => {
    expect(() =>
      register({ email: 'a@example.com', role: 'admin', displayName: 'Lab' }),
    ).toThrow(z.ZodError);
  });

  it('rejects unexpected extra fields', () => {
    expect(() =>
      register({
        email: 'a@example.com',
        displayName: 'Lab',
        internal: true,
      }),
    ).toThrow(z.ZodError);
  });

  it('copies only allowed settings', () => {
    expect(mergeSettings({ theme: 'light' }, { language: 'ar' })).toEqual({
      theme: 'light',
      language: 'ar',
    });
  });

  it('rejects unknown setting keys', () => {
    expect(() => mergeSettings({}, { admin: true })).toThrow(z.ZodError);
  });

  it('rejects a prototype-pollution payload without changing Object.prototype', () => {
    const payload = JSON.parse(
      '{"__proto__":{"polluted":true}}',
    ) as Record<string, unknown>;
    expect(() => mergeSettings({}, payload)).toThrow(z.ZodError);
    expect(({} as Record<string, unknown>)['polluted']).toBeUndefined();
  });
});
