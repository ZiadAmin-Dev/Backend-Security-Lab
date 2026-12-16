import { describe, expect, it } from 'vitest';
import { decide, reflectionEnabled } from '../src/insecureGrpc.js';

/** No TLS, no metadata check, full reflection. */
describe('vulnerable gRPC service (demonstration only)', () => {
  it('accepts plaintext with no credentials', () => {
    expect(decide({ tls: false, metadata: {}, method: 'orders.Admin' })).toBe('OK');
  });

  it('advertises every method in production', () => {
    expect(reflectionEnabled(true)).toBe(true);
  });
});
