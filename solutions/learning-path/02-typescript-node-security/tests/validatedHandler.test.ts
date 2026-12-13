import { afterEach, describe, expect, it } from 'vitest';
import { z } from 'zod';
import { handleRequest, safeSettings } from '../src/validatedHandler.js';

describe('Stage 02 challenge solution', () => {
  afterEach(() => {
    delete (Object.prototype as Record<string, unknown>)['polluted'];
  });

  it('accepts a valid body and grants no client-selected privilege', () => {
    const result = handleRequest({
      email: 'a@example.com',
      displayName: 'Lab User',
      theme: 'dark',
    });
    expect(result).toEqual({
      email: 'a@example.com',
      displayName: 'Lab User',
      theme: 'dark',
    });
    expect(result).not.toHaveProperty('role');
  });

  it('rejects a forged admin role', () => {
    expect(() =>
      handleRequest({ email: 'a@example.com', role: 'admin' }),
    ).toThrow(z.ZodError);
  });

  it('rejects missing fields', () => {
    expect(() => handleRequest({})).toThrow(z.ZodError);
  });

  it('rejects unexpected fields', () => {
    expect(() =>
      handleRequest({
        email: 'a@example.com',
        displayName: 'Lab',
        internal: true,
      }),
    ).toThrow(z.ZodError);
  });

  it('rejects a prototype-pollution payload without polluting Object.prototype', () => {
    const payload = JSON.parse(
      '{"email":"a@example.com","displayName":"Lab","__proto__":{"polluted":true}}',
    ) as Record<string, unknown>;
    expect(() => handleRequest(payload)).toThrow(/Unsafe key rejected/);
    expect(({} as Record<string, unknown>)['polluted']).toBeUndefined();
  });

  it('copies only allowed settings into a null-prototype object', () => {
    const input = handleRequest({
      email: 'a@example.com',
      displayName: 'Lab',
      theme: 'light',
    });
    const settings = safeSettings(input);
    expect(settings).toEqual({ theme: 'light' });
    expect(Object.getPrototypeOf(settings)).toBeNull();
  });
});
