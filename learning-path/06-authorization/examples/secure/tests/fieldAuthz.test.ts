import { describe, expect, it } from 'vitest';
import { applyProfileUpdate, pickWritable, publicView, renderFor, type UserProfile } from '../src/fieldAuthz.js';

const profile: UserProfile = {
  id: 'u1',
  tenantId: 't1',
  displayName: 'Alice',
  email: 'alice@example.test',
  role: 'customer',
  isAdmin: false,
};
const self = { id: 'u1', tenantId: 't1', roles: ['customer'] };

/**
 * The attacker's toolkit here is small: add a field, add a weirdly named
 * field, ask for a view. These tests make sure none of it changes the answer.
 */
describe('property-level authorization', () => {
  it('ignores fields the caller is not allowed to write', () => {
    const picked = pickWritable({ displayName: 'Alicia', role: 'admin', isAdmin: true });
    // Only the display name survives the allowlist.
    expect(picked).toEqual({ displayName: 'Alicia' });

    const updated = applyProfileUpdate(profile, { displayName: 'Alicia', role: 'admin' }, self);
    // `role: admin` went in. It did not stick. Good.
    expect(updated.role).toBe('customer');
    expect(updated.isAdmin).toBe(false);
  });

  it('does not treat a prototype-looking key as a writable field', () => {
    const malicious = JSON.parse('{"displayName":"Alicia","__proto__":{"isAdmin":true}}') as Record<string, unknown>;
    const updated = applyProfileUpdate(profile, malicious, self);
    // Cute payload. Ignored, because it is not on the allowlist.
    expect(updated.displayName).toBe('Alicia');
    expect(updated.isAdmin).toBe(false);
  });

  it('does not expose internal fields in any response view', () => {
    for (const view of [publicView(profile), renderFor(self, profile)]) {
      const json = JSON.stringify(view);
      // `isAdmin` is in the store. It must never ride along in a response.
      expect(json).not.toContain('isAdmin');
      expect(json).not.toContain('tenantId');
    }
  });

  it('treats reading a field as an authorization decision too', () => {
    expect(renderFor(self, profile).role).toBeUndefined();
    const admin = { id: 'a', tenantId: 't1', roles: ['tenant-admin'] };
    // Same profile, different eyes. The admin sees the role.
    expect(renderFor(admin, profile).role).toBe('customer');
    expect(() => renderFor({ ...self, tenantId: 't2' }, profile)).toThrow('Forbidden');
  });

  it('still checks the object before applying field rules', () => {
    const other = { id: 'u2', tenantId: 't1', roles: ['customer'] };
    // Safe fields do not make somebody else's profile yours to edit.
    expect(() => applyProfileUpdate(profile, { displayName: 'Hacked' }, other)).toThrow('Forbidden');
  });
});
