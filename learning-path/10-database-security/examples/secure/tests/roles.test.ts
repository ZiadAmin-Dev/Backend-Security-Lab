import { describe, expect, it } from 'vitest';
import {
  accountIsLeastPrivilege,
  connectionAllowed,
  effectivePrivileges,
  usesBuiltinAdmin,
  type PolicyGrant,
  type Role,
} from '../src/roles.js';

const roles: readonly Role[] = [
  { name: 'app', inherits: [], superuser: false, bypassrls: false, ownsTables: false },
  { name: 'reader', inherits: [], superuser: false, bypassrls: false, ownsTables: false },
  { name: 'bad', inherits: ['bad'], superuser: false, bypassrls: false, ownsTables: false },
];
const grants: readonly PolicyGrant[] = [
  { role: 'reader', object: 'orders', privileges: ['SELECT'] },
  { role: 'app', object: 'orders', privileges: ['SELECT', 'INSERT', 'UPDATE', 'DELETE'] },
];

/** The database account is a boundary. These tests ask what it can actually do. */
describe('roles and grants', () => {
  it('inherits grants without looping on a cycle', () => {
    expect(effectivePrivileges('app', roles, grants).has('orders:SELECT')).toBe(true);
    expect(effectivePrivileges('bad', roles, grants).size).toBe(0);
  });

  it('refuses an owner, superuser or BYPASSRLS application account', () => {
    const good = roles[0]!;
    expect(accountIsLeastPrivilege(good, grants, 'app')).toBe(true);
    expect(accountIsLeastPrivilege({ ...good, ownsTables: true }, grants, 'app')).toBe(false);
    expect(accountIsLeastPrivilege({ ...good, bypassrls: true }, grants, 'app')).toBe(false);
    expect(accountIsLeastPrivilege({ ...good, superuser: true }, grants, 'app')).toBe(false);
  });

  it('restricts connections and refuses built-in admin names', () => {
    expect(connectionAllowed(['127.0.0.1'], '127.0.0.1')).toBe(true);
    expect(connectionAllowed(['127.0.0.1'], '0.0.0.0')).toBe(false);
    expect(usesBuiltinAdmin('postgres')).toBe(true);
    expect(usesBuiltinAdmin('lab_app')).toBe(false);
  });
});
