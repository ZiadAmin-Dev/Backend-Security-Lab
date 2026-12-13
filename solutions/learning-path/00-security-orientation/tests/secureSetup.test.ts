import { describe, expect, it } from 'vitest';
import {
  formatStartupMessage,
  resolveSetupConfig,
  SetupConfigError,
} from '../src/secureSetup.js';

describe('Stage 00 challenge solution', () => {
  it('uses safe defaults when all variables are absent', () => {
    const config = resolveSetupConfig({});
    expect(config).toEqual({ host: '127.0.0.1', port: 3000, debug: false });
  });

  it('accepts an explicit localhost host', () => {
    expect(resolveSetupConfig({ HOST: 'localhost' }).host).toBe('localhost');
  });

  it.each(['0.0.0.0', '192.168.1.10', 'example.com'])(
    'rejects non-local host %s',
    (host) => {
      expect(() => resolveSetupConfig({ HOST: host })).toThrow(SetupConfigError);
    },
  );

  it.each(['abc', '0', '70000', '3000.5'])(
    'rejects invalid port %s',
    (port) => {
      expect(() => resolveSetupConfig({ PORT: port })).toThrow(SetupConfigError);
    },
  );

  it('enables debug only with an explicit true', () => {
    expect(resolveSetupConfig({}).debug).toBe(false);
    expect(resolveSetupConfig({ DEBUG: 'false' }).debug).toBe(false);
    expect(resolveSetupConfig({ DEBUG: 'true' }).debug).toBe(true);
  });

  it('never writes a token value to the startup message', () => {
    const config = resolveSetupConfig({ API_TOKEN: 'dummy-secret' });
    const message = formatStartupMessage(config);
    expect(message).not.toContain('dummy-secret');
    expect(message).not.toContain('API_TOKEN');
  });
});
