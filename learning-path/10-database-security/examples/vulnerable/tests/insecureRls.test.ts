import { describe, expect, it } from 'vitest';
import { backupQuery, rowVisible, useRestrictivePolicy } from '../src/insecureRls.js';

/** The policy exists; the bypasses make it meaningless. */
describe('vulnerable RLS (demonstration only)', () => {
  it('the owner sees another tenant row', () => {
    expect(rowVisible({ rowTenant: 't2', sessionTenant: 't1', isOwner: true })).toBe(true);
  });

  it('a backup silently omits filtered rows', () => {
    expect(backupQuery('off')).toContain('row_security = off');
  });

  it('uses only permissive policies', () => {
    expect(useRestrictivePolicy()).toBe(false);
  });
});
