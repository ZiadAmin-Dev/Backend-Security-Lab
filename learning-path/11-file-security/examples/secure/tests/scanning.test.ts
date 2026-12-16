import { describe, expect, it } from 'vitest';
import { acceptAfterScan, scanningDoesNotProve } from '../src/scanning.js';

/** A clean scan is a point-in-time signal, not a safety certificate. */
describe('scanning as one layer', () => {
  it('accepts only a clean, fresh result from a named engine', () => {
    expect(acceptAfterScan({ status: 'clean', engine: 'lab-engine', signatureAgeSeconds: 100 }, 3600)).toBe(true);
    expect(acceptAfterScan({ status: 'infected', engine: 'lab-engine', signatureAgeSeconds: 100 }, 3600)).toBe(false);
    expect(acceptAfterScan({ status: 'unknown', engine: '', signatureAgeSeconds: 100 }, 3600)).toBe(false);
  });

  it('refuses stale signatures', () => {
    expect(acceptAfterScan({ status: 'clean', engine: 'lab-engine', signatureAgeSeconds: 5000 }, 3600)).toBe(false);
  });

  it('names the residual risk', () => {
    expect(scanningDoesNotProve().join(' ')).toContain('zero-day');
  });
});
