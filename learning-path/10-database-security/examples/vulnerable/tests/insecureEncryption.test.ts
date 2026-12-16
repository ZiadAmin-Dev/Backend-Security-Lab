import { describe, expect, it } from 'vitest';
import { KEY, mode, nonce, rotationNeeded } from '../src/insecureEncryption.js';

/** ECB, a fixed nonce, a hardcoded key and no rotation. */
describe('vulnerable encryption (demonstration only)', () => {
  it('uses ECB and a predictable nonce', () => {
    expect(mode()).toBe('aes-256-ecb');
    expect(nonce()).toBe(42);
  });

  it('hardcodes the key and never rotates it', () => {
    expect(KEY).toBe('lab-hardcoded-key');
    expect(rotationNeeded(1000, 9999999, true)).toBe(false);
  });
});
