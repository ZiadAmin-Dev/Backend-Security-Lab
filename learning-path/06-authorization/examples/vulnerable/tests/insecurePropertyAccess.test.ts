import { describe, expect, it } from 'vitest';
import { applyUpdate, render, type Profile } from '../src/insecurePropertyAccess.js';

const profile: Profile = {
  id: 'u1',
  tenantId: 't1',
  displayName: 'Alice',
  email: 'alice@example.test',
  role: 'customer',
  isAdmin: false,
};

describe('vulnerable property access (demonstration only)', () => {
  it('a client can write privileged fields through the binder', () => {
    const updated = applyUpdate(profile, { displayName: 'Alice', role: 'admin', isAdmin: true });
    expect(updated.role).toBe('admin');
    expect(updated.isAdmin).toBe(true);
  });

  it('a response exposes fields that were meant to stay internal', () => {
    expect(render(profile)).toHaveProperty('tenantId', 't1');
    expect(render(profile)).toHaveProperty('isAdmin', false);
  });
});
