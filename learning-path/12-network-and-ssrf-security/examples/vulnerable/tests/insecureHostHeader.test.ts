import { describe, expect, it } from 'vitest';
import { acceptsAbsoluteForm, hostFromHeader, trustFirstForwarded } from '../src/insecureHostHeader.js';

/** Anything the caller says about the host is accepted as the host. */
describe('vulnerable host header (demonstration only)', () => {
  it('takes an unowned host at face value', () => {
    expect(hostFromHeader('evil.example')).toBe('evil.example');
    expect(acceptsAbsoluteForm('http://evil.example/')).toBe(true);
  });

  it('trusts a caller-supplied forwarding value', () => {
    expect(trustFirstForwarded('10.0.0.1', ['203.0.113.9', '10.0.0.1'])).toBe('203.0.113.9');
  });
});
