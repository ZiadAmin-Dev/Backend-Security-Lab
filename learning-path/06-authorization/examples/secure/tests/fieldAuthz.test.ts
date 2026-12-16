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

describe('property-level authorization', () => {
  it('ignores fields the caller is not allowed to write', () => {
    const picked = pickWritable({ displayName: 'Alicia', role: 'admin', isAdmin: true });
    expect(picked).toEqual({ displayName: 'Alicia' });

    const updated = applyProfileUpdate(profile, { displayName: 'Alicia', role: 'admin' }, self);
    expect(updated.role).toBe('customer');
    expect(updated.isAdmin).toBe(false);
  });

  it('does not treat a prototype-looking key as a writable field', () => {
    const malicious = JSON.parse('{"displayName":"Alicia","__proto__":{"isAdmin":true}}') as Record<string, unknown>;
    const updated = applyProfileUpdate(profile, malicious, self);
    expect(updated.displayName).toBe('Alicia');
    expect(updated.isAdmin).toBe(false);
  });

  it('does not expose internal fields in any response view', () => {
    for (const view of [publicView(profile), renderFor(self, profile)]) {
      const json = JSON.stringify(view);
      expect(json).not.toContain('isAdmin');
      expect(json).not.toContain('tenantId');
    }
  });

  it('treats reading a field as an authorization decision too', () => {
    expect(renderFor(self, profile).role).toBeUndefined();
    const admin = { id: 'a', tenantId: 't1', roles: ['tenant-admin'] };
    expect(renderFor(admin, profile).role).toBe('customer');
    expect(() => renderFor({ ...self, tenantId: 't2' }, profile)).toThrow('Forbidden');
  });

  it('still checks the object before applying field rules', () => {
    const other = { id: 'u2', tenantId: 't1', roles: ['customer'] };
    expect(() => applyProfileUpdate(profile, { displayName: 'Hacked' }, other)).toThrow('Forbidden');
  });
});
