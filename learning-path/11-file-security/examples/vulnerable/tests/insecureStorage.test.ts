import { describe, expect, it } from 'vitest';
import { cleanup, POLICY } from '../src/insecureStorage.js';

/** Public, writable, executable, with no cleanup. */
describe('vulnerable storage (demonstration only)', () => {
  it('stores uploads in the webroot', () => {
    expect(POLICY.outsideWebroot).toBe(false);
    expect(POLICY.publicDirectory).toBe(true);
    expect(POLICY.executable).toBe(true);
  });

  it('leaves temp files behind', () => {
    expect(cleanup(['tmp/a', 'tmp/b'], [])).toBe(true);
  });
});
