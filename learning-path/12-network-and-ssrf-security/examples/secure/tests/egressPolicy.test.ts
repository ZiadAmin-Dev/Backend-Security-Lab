import { describe, expect, it } from 'vitest';
import {
  egressDecision,
  proxyIsClientControlled,
  serviceCallAllowed,
  validatedHop,
  type EgressPolicy,
} from '../src/egressPolicy.js';

/** Where may this service connect, and through whose proxy? */
const allowlist: EgressPolicy = {
  mode: 'allowlist',
  allowedHosts: new Set(['preview.example', 'b.example']),
  enforceAtConnect: true,
};

describe('egress policy', () => {
  it('checks the address even when the hostname is allowlisted', () => {
    expect(egressDecision('preview.example', '93.184.216.34', allowlist)).toBe('allow');
    expect(egressDecision('unknown.example', '93.184.216.34', allowlist)).toBe('deny');
    expect(egressDecision('preview.example', '10.0.0.5', allowlist)).toBe('deny');
    expect(egressDecision('preview.example', '::ffff:169.254.169.254', allowlist)).toBe('deny');
  });

  it('treats a blocklist as a last resort', () => {
    const blocklist: EgressPolicy = {
      mode: 'blocklist',
      allowedHosts: new Set(),
      blockedHosts: new Set(['evil.example']),
      enforceAtConnect: true,
    };
    expect(egressDecision('other.example', '93.184.216.34', blocklist)).toBe('allow');
    expect(egressDecision('evil.example', '93.184.216.34', blocklist)).toBe('deny');
    expect(egressDecision('other.example', '169.254.169.254', blocklist)).toBe('deny');
  });

  it('turns a URL and its DNS answer into one validated hop', () => {
    expect(validatedHop('https://preview.example/x', {
      addresses: ['93.184.216.34'], resolvedAt: 1_000,
    }, allowlist, 5_000)).toEqual({
      scheme: 'https', host: 'preview.example', port: 443, address: '93.184.216.34',
    });
    expect(validatedHop('https://preview.example/x', {
      addresses: ['127.0.0.1'], resolvedAt: 1_000,
    }, allowlist, 5_000)).toBeNull();
    expect(validatedHop('https://preview.example/x', {
      addresses: ['93.184.216.34'], resolvedAt: 0,
    }, allowlist, 60_000)).toBeNull();
  });

  it('keeps service and proxy decisions explicit', () => {
    const grants = new Map([['orders', new Set(['payments'])]]);
    expect(serviceCallAllowed('orders', 'payments', grants)).toBe(true);
    expect(serviceCallAllowed('orders', 'admin', grants)).toBe(false);
    expect(proxyIsClientControlled({ proxy: 'http://evil:3128', source: 'request' })).toBe(true);
    expect(proxyIsClientControlled({ proxy: 'https://egress.example:3128', source: 'config' })).toBe(false);
  });
});
