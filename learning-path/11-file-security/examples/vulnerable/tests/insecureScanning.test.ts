import { describe, expect, it } from 'vitest';
import { accept } from '../src/insecureScanning.js';

/** Every result is treated as a clean verdict. */
describe('vulnerable scanning (demonstration only)', () => {
  it('accepts unknown and infected results alike', () => {
    expect(accept({ status: 'unknown', engine: '', signatureAgeSeconds: 999999 })).toBe(true);
    expect(accept({ status: 'infected', engine: 'lab-engine', signatureAgeSeconds: 0 })).toBe(true);
  });
});
