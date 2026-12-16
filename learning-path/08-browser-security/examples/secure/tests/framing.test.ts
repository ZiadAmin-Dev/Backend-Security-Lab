import { describe, expect, it } from 'vitest';
import {
  mayFrame,
  requiresTransactionAuthorization,
  sameSiteWithholdsOnCrossSiteIframe,
  sufficientDefense,
  type FramingConfig,
} from '../src/framing.js';

const config: FramingConfig = {
  frameAncestors: 'none',
  xFrameOptions: 'DENY',
  sameSite: 'Lax',
};

/** Clickjacking works when a page can be framed and a click has real power. */
describe('framing defenses', () => {
  it('refuses framing when either header says no', () => {
    expect(mayFrame(config, { topIsSameOrigin: true })).toBe(false);
    expect(mayFrame({ ...config, frameAncestors: 'self', xFrameOptions: 'SAMEORIGIN' },
      { topIsSameOrigin: false })).toBe(false);
  });

  it('does not rely on frame busters or SameSite', () => {
    expect(sufficientDefense('frame-buster')).toBe(false);
    expect(sufficientDefense('samesite')).toBe(false);
    expect(sufficientDefense('frame-ancestors')).toBe(true);
    expect(sufficientDefense('x-frame-options')).toBe(true);
  });

  it('keeps SameSite as a cookie-only layer', () => {
    expect(sameSiteWithholdsOnCrossSiteIframe('Lax')).toBe(true);
    expect(sameSiteWithholdsOnCrossSiteIframe('None')).toBe(false);
  });

  it('requires server-side authorization for sensitive actions', () => {
    expect(requiresTransactionAuthorization('read')).toBe(false);
    expect(requiresTransactionAuthorization('delete')).toBe(true);
    expect(requiresTransactionAuthorization('transfer')).toBe(true);
  });
});
