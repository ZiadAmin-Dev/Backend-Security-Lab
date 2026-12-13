import { describe, expect, it } from 'vitest';
import { LabConfigError, resolveLabConfig } from '../src/labConfig.js';

describe('secure lab configuration', () => {
  it('uses a localhost-only default when nothing is configured', () => {
    const config = resolveLabConfig({});
    expect(config.host).toBe('127.0.0.1');
    expect(config.port).toBe(3000);
    expect(config.debug).toBe(false);
  });

  it('allows an explicit localhost value', () => {
    expect(resolveLabConfig({ LAB_HOST: 'localhost' }).host).toBe('localhost');
  });

  it.each(['0.0.0.0', '::', '192.168.1.10', 'example.com'])(
    'rejects non-local host %s',
    (host) => {
      expect(() => resolveLabConfig({ LAB_HOST: host })).toThrow(LabConfigError);
    },
  );

  it.each(['not-a-number', '0', '70000', '3000.5'])(
    'rejects invalid port %s',
    (port) => {
      expect(() => resolveLabConfig({ LAB_PORT: port })).toThrow(LabConfigError);
    },
  );

  it('rejects an empty label so the lab stays clearly marked', () => {
    expect(() => resolveLabConfig({ LAB_LABEL: '   ' })).toThrow(LabConfigError);
  });

  it('does not leak environment values in error messages', () => {
    expect(() =>
      resolveLabConfig({ LAB_HOST: '0.0.0.0', LAB_TOKEN: 'dummy-secret' }),
    ).toThrow(/must be 127\.0\.0\.1 or localhost/);
  });
});
