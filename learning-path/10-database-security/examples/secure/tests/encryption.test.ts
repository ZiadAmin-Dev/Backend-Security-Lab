import { describe, expect, it } from 'vitest';
import { randomBytes } from 'node:crypto';
import {
  authenticatedMode,
  decrypt,
  encrypt,
  keysSeparateFromData,
  protectionFor,
  rotationNeeded,
  secretHardcoded,
} from '../src/encryption.js';

const key = randomBytes(32); // fake lab key, never a real secret

/** Real AES-GCM runs here with a fake key; no personal data is involved. */
describe('encryption and keys', () => {
  it('chooses the right protection per purpose', () => {
    expect(protectionFor('password')).toBe('hash');
    expect(protectionFor('email')).toBe('encrypt');
    expect(protectionFor('apiKey')).toBe('hash');
    expect(protectionFor('theme')).toBe('plain');
  });

  it('uses an authenticated mode and rejects ECB', () => {
    expect(authenticatedMode('aes-256-gcm')).toBe(true);
    expect(authenticatedMode('aes-256-ecb')).toBe(false);
  });

  it('encrypts and decrypts with integrity', () => {
    const value = encrypt('user@lab.test', key);
    expect(value.ciphertext).not.toContain('lab.test');
    expect(decrypt(value, key)).toBe('user@lab.test');
    const tampered = { ...value, tag: randomBytes(16).toString('hex') };
    expect(() => decrypt(tampered, key)).toThrow();
  });

  it('rotates on age, use or compromise and keeps keys apart', () => {
    expect(rotationNeeded(10, 10, false)).toBe(false);
    expect(rotationNeeded(100, 10, false)).toBe(true);
    expect(rotationNeeded(10, 10, true)).toBe(true);
    // Parameters: "key stored with data?", "same file?". Both must be false.
    expect(keysSeparateFromData(false, true)).toBe(false);
    expect(keysSeparateFromData(true, false)).toBe(false);
    expect(keysSeparateFromData(false, false)).toBe(true);
    expect(secretHardcoded('const password = "secret123"')).toBe(true);
  });
});
