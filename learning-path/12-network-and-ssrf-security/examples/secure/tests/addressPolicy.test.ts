import { describe, expect, it } from 'vitest';
import {
  classifyAddress,
  connectUsesPin,
  isPublicAddress,
  normalizeAddress,
  pinValidatedDestination,
} from '../src/addressPolicy.js';

/** The address is the fact. The hostname was only a claim. */
describe('address policy', () => {
  it('unmaps IPv6 forms that reach the same host', () => {
    expect(normalizeAddress('::ffff:169.254.169.254')).toBe('169.254.169.254');
    expect(normalizeAddress('::ffff:7b7b:7b7b')).toBe('123.123.123.123');
    expect(normalizeAddress('64:ff9b::a9fe:a9fe')).toBe('169.254.169.254');
  });

  it('classifies every range an SSRF filter must know', () => {
    expect(classifyAddress('127.0.0.1')?.classification).toBe('loopback');
    expect(classifyAddress('10.0.0.1')?.classification).toBe('private');
    expect(classifyAddress('172.16.0.1')?.classification).toBe('private');
    expect(classifyAddress('192.168.1.1')?.classification).toBe('private');
    expect(classifyAddress('169.254.169.254')?.classification).toBe('metadata');
    expect(classifyAddress('::1')?.classification).toBe('loopback');
    expect(classifyAddress('fc00::1')?.classification).toBe('unique-local');
    expect(classifyAddress('fe80::1')?.classification).toBe('link-local');
    expect(classifyAddress('fd00:ec2::254')?.classification).toBe('metadata');
    expect(classifyAddress('224.0.0.1')?.classification).toBe('multicast');
    expect(isPublicAddress('8.8.8.8')).toBe(true);
    expect(isPublicAddress('::ffff:169.254.169.254')).toBe(false);
  });

  it('pins the address it checked and refuses any non-public answer', () => {
    const pinned = pinValidatedDestination('preview.example', 443, {
      addresses: ['93.184.216.34'],
      resolvedAt: 1_000,
    }, 5_000);
    expect(pinned).toEqual({ host: 'preview.example', address: '93.184.216.34', port: 443 });
    expect(connectUsesPin(pinned, '93.184.216.34')).toBe(true);
    expect(connectUsesPin(pinned, '127.0.0.1')).toBe(false); // rebinding at connect
    expect(() => pinValidatedDestination('evil.example', 443, {
      addresses: ['169.254.169.254'], resolvedAt: 1_000,
    }, 1_010)).toThrow('non-public');
    expect(() => pinValidatedDestination('evil.example', 443, {
      addresses: ['93.184.216.34', '10.0.0.5'], resolvedAt: 1_000,
    }, 1_010)).toThrow('non-public');
  });

  it('expires stale DNS answers', () => {
    expect(() => pinValidatedDestination('preview.example', 443, {
      addresses: ['93.184.216.34'], resolvedAt: 1_000,
    }, 40_000)).toThrow('freshness');
  });
});
