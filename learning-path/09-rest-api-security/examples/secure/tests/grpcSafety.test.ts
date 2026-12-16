import { describe, expect, it } from 'vitest';
import { grpcDecide, publicError, reflectionAllowed, withinMessageLimit } from '../src/grpcSafety.js';

const base = {
  tls: true,
  mtls: false,
  metadata: { authorization: 'Bearer lab-token' },
  method: 'orders.Get',
};

/** TLS protects the channel; it is not a permission check on the method. */
describe('gRPC security', () => {
  it('refuses plaintext and missing credentials', () => {
    expect(grpcDecide({ ...base, tls: false }, { roles: ['reader'] })).toBe('UNAUTHENTICATED');
    expect(grpcDecide({ ...base, metadata: {} }, { roles: ['reader'] })).toBe('UNAUTHENTICATED');
    expect(grpcDecide(base, undefined)).toBe('UNAUTHENTICATED');
  });

  it('authorizes each method by role', () => {
    expect(grpcDecide(base, { roles: ['reader'] })).toBe('OK');
    expect(grpcDecide(base, { roles: ['admin'] })).toBe('PERMISSION_DENIED');
    expect(grpcDecide({ ...base, method: 'orders.Admin' }, { roles: ['admin'] })).toBe('OK');
    expect(grpcDecide({ ...base, method: 'orders.Secret' }, { roles: ['admin'] })).toBe('PERMISSION_DENIED');
  });

  it('bounds messages, hides reflection and returns generic errors', () => {
    expect(withinMessageLimit(1024)).toBe(true);
    expect(withinMessageLimit(5 * 1024 * 1024)).toBe(false);
    expect(reflectionAllowed('production')).toBe(false);
    expect(reflectionAllowed('development')).toBe(true);
    expect(publicError('PERMISSION_DENIED')).toBe('Permission denied');
  });
});
