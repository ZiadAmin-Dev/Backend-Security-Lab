import { describe, expect, it } from 'vitest';
import { backupAcceptable, createPooledConnection, decideAccess, redactLog, type AccessRequest } from '../src/secureDataLayer.js';

const good: AccessRequest = {
  role: 'app', operation: 'SELECT', rowTenant: 't1', rowOwner: 'alice',
  sessionTenant: 't1', userId: 'alice',
};

/** Every request is one a service might actually make. The database decides. */
describe('Stage 10 challenge solution', () => {
  it('allows a scoped read with a bounded limit', () => {
    const decision = decideAccess({ ...good, limit: 99999999 });
    expect(decision.allowed).toBe(true);
    expect(decision.limit).toBe(100);
  });

  it('refuses operations the account is not granted', () => {
    expect(decideAccess({ ...good, operation: 'DROP' }).status).toBe(403);
    expect(decideAccess({ ...good, role: 'reporting', operation: 'DELETE' }).status).toBe(403);
  });

  it('hides another tenant and another owner', () => {
    expect(decideAccess({ ...good, rowTenant: 't2' }).status).toBe(404);
    expect(decideAccess({ ...good, operation: 'DELETE', rowOwner: 'bob' }).status).toBe(404);
  });

  it('resets pooled tenant context on release', () => {
    const pool = createPooledConnection();
    const rows = [{ tenant: 't1' }, { tenant: 't2' }];
    pool.setTenant('t1');
    expect(pool.visibleRows(rows)).toHaveLength(1);
    pool.release();
    expect(pool.currentTenant()).toBeNull();
    expect(pool.visibleRows(rows)).toHaveLength(0);
  });

  it('keeps secrets out of logs and requires a tested encrypted backup', () => {
    const line = redactLog({ email: 'user@lab.test', password: 'lab-secret', page: 2 });
    expect(line).not.toContain('lab-secret');
    expect(line).not.toContain('user@lab.test');
    expect(backupAcceptable({ encrypted: true, restricted: true, restoreTested: true })).toBe(true);
    expect(backupAcceptable({ encrypted: true, restricted: true, restoreTested: false })).toBe(false);
  });
});
