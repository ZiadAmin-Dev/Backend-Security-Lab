import { describe, expect, it } from 'vitest';
import { resolveLabConfig } from '../src/labConfig.js';

/**
 * These tests deliberately document the insecure behavior. They are evidence
 * of the weakness, not a claim that the vulnerable module is safe.
 */
describe('vulnerable lab configuration (intentional weaknesses)', () => {
  it('defaults to 0.0.0.0, which is not localhost-only', () => {
    const config = resolveLabConfig({});
    expect(config.host).toBe('0.0.0.0');
  });

  it('accepts a private network address without complaint', () => {
    const config = resolveLabConfig({ LAB_HOST: '192.168.1.10' });
    expect(config.host).toBe('192.168.1.10');
  });

  it('accepts a malformed port and produces NaN', () => {
    const config = resolveLabConfig({ LAB_PORT: 'not-a-number' });
    expect(Number.isNaN(config.port)).toBe(true);
  });

  it('does not force a clear vulnerable label', () => {
    const config = resolveLabConfig({});
    expect(config.label).toBe('unlabelled-demo');
  });
});
