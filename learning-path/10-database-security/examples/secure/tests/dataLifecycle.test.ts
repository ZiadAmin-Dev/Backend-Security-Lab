import { describe, expect, it } from 'vitest';
import {
  auditEvent,
  backupIsTrustworthy,
  exportAllowed,
  redactQueryLog,
  replicaIsSafe,
} from '../src/dataLifecycle.js';

/** Backups, replicas, logs and exports are copies of the data. */
describe('data lifecycle', () => {
  it('requires encrypted, restricted, restore-tested backups', () => {
    expect(backupIsTrustworthy({ encrypted: true, accessRestricted: true, restoreTested: true })).toBe(true);
    expect(backupIsTrustworthy({ encrypted: true, accessRestricted: true, restoreTested: false })).toBe(false);
  });

  it('requires a separate read-only replica credential over TLS', () => {
    expect(replicaIsSafe({ readOnly: true, tls: true, separateCredentials: true })).toBe(true);
    expect(replicaIsSafe({ readOnly: true, tls: false, separateCredentials: true })).toBe(false);
  });

  it('redacts secrets from query logs', () => {
    const line = redactQueryLog('SELECT * FROM users WHERE email = $1', {
      email: 'user@lab.test', password: 'lab-secret', page: 2,
    });
    expect(line).not.toContain('lab-secret');
    expect(line).not.toContain('user@lab.test');
    expect(line).toContain('[REDACTED]');
    expect(line).toContain('page');
  });

  it('requires an approved reporting role for exports', () => {
    expect(exportAllowed('reporting', true)).toBe(true);
    expect(exportAllowed('admin', true)).toBe(false);
    expect(exportAllowed('reporting', false)).toBe(false);
  });

  it('writes bounded structured audit events', () => {
    const event = auditEvent('order.read', 'alice', 'denied');
    expect(event).toContain('"result":"denied"');
    expect(event).not.toContain('\n');
  });
});
