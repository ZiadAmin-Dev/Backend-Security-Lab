import { describe, expect, it } from 'vitest';
import {
  allowByHostOnly,
  blocked,
  trustAnyService,
  useCallerProxy,
} from '../src/insecureEgress.js';

/** Hostname trust, a short blocklist, and caller-controlled routing. */
describe('vulnerable egress policy (demonstration only)', () => {
  it('treats an allowed hostname as an allowed address', () => {
    expect(allowByHostOnly('preview.example', ['preview.example'])).toBe(true);
  });

  it('forgets IPv6 forms of a blocked address', () => {
    expect(blocked('169.254.169.254')).toBe(true);
    expect(blocked('::ffff:169.254.169.254')).toBe(false);
  });

  it('accepts a caller-supplied proxy and any service identity', () => {
    expect(useCallerProxy({ proxy: 'http://attacker.example:3128' })).toBe('http://attacker.example:3128');
    expect(trustAnyService('nobody')).toBe(true);
  });
});
