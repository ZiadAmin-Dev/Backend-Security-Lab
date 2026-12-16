import { describe, expect, it } from 'vitest';
import { createApiKeyService } from '../src/apiKeys.js';

/**
 * A service credential is a password for a program. These tests check scope,
 * limits, rotation and revocation — the things that make a leak survivable.
 */
describe('API key lifecycle', () => {
  it('enforces scopes and usage limits', () => {
    const keys = createApiKeyService();
    const key = keys.issue(['read'], 2);
    expect(keys.verify(key, 'read')).toBe(true);
    expect(keys.verify(key, 'read')).toBe(true);
    // Third call is beyond the limit, so the key stops working.
    expect(keys.verify(key, 'read')).toBe(false);
    expect(keys.verify(key, 'write')).toBe(false);
  });

  it('revokes a key', () => {
    const keys = createApiKeyService();
    const key = keys.issue(['read']);
    keys.revoke(key);
    expect(keys.verify(key, 'read')).toBe(false);
  });

  it('rotates to a new secret while keeping the scope', () => {
    const keys = createApiKeyService();
    const original = keys.issue(['read']);
    const replacement = keys.rotate(original);
    expect(replacement).not.toBe(original);
    expect(keys.verify(original, 'read')).toBe(false);
    expect(keys.verify(replacement, 'read')).toBe(true);
    expect(keys.describe(replacement)?.prefix).toContain('lab_');
  });
});
