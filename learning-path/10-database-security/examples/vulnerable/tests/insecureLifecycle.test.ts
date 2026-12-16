import { describe, expect, it } from 'vitest';
import { backupReady, exportAllowed, logQuery, replicaConfig } from '../src/insecureLifecycle.js';

/** Every copy of the data is treated as automatically safe. */
describe('vulnerable lifecycle (demonstration only)', () => {
  it('accepts an untested plain backup and a writable replica', () => {
    expect(backupReady()).toBe(true);
    expect(replicaConfig()).toEqual({ readOnly: false, tls: false, separateCredentials: false });
  });

  it('logs secrets and allows any export', () => {
    expect(logQuery({ password: 'lab-secret', email: 'user@lab.test' })).toContain('lab-secret');
    expect(exportAllowed('anyone', false)).toBe(true);
  });
});
