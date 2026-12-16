import { describe, expect, it } from 'vitest';
import {
  localOnlyPolicy,
  referentialChecksBypassRls,
  rlsAllows,
  tenantPolicy,
  type RlsContext,
} from '../src/rls.js';

const base: RlsContext = {
  enabled: true,
  forceRls: true,
  isOwner: false,
  superuser: false,
  bypassrls: false,
  rowSecurity: 'on',
  rowTenant: 't1',
  sessionTenant: 't1',
  policies: [tenantPolicy()],
};

/** The policy exists only if the database refuses the wrong row. */
describe('row-level security', () => {
  it('scopes rows by tenant', () => {
    expect(rlsAllows(base)).toBe(true);
    expect(rlsAllows({ ...base, rowTenant: 't2' })).toBe(false);
  });

  it('names the bypass conditions explicitly', () => {
    expect(rlsAllows({ ...base, isOwner: true, forceRls: false })).toBe(true);
    expect(rlsAllows({ ...base, isOwner: true, forceRls: true })).toBe(true);
    expect(rlsAllows({ ...base, superuser: true, rowTenant: 't2' })).toBe(true);
    expect(rlsAllows({ ...base, bypassrls: true, rowTenant: 't2' })).toBe(true);
  });

  it('fails loudly when row_security is off', () => {
    expect(() => rlsAllows({ ...base, rowSecurity: 'off' })).toThrow('row security');
  });

  it('combines restrictive policies with AND', () => {
    const withLocal = { ...base, policies: [tenantPolicy(), localOnlyPolicy(true)] };
    expect(rlsAllows(withLocal)).toBe(true);
    expect(rlsAllows({ ...withLocal, policies: [tenantPolicy(), localOnlyPolicy(false)] })).toBe(false);
  });

  it('remembers that integrity checks bypass RLS', () => {
    expect(referentialChecksBypassRls()).toBe(true);
  });
});
