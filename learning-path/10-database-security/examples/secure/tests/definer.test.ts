import { describe, expect, it } from 'vitest';
import { definerSafety, dangerousExtension, isSafeSearchPath, safeDefinerStatement } from '../src/definer.js';

const trusted = ['admin'];
const safe = {
  searchPath: ['admin', 'pg_temp'],
  publiclyExecutable: false,
  createdWithRevokeInSameTransaction: true,
  ownerIsSuperuser: false,
};

/** A privileged function is only safe if the caller cannot influence its names. */
describe('SECURITY DEFINER safety', () => {
  it('requires trusted schemas first and pg_temp last', () => {
    expect(isSafeSearchPath(['admin', 'pg_temp'], trusted)).toBe(true);
    expect(isSafeSearchPath(['public', 'admin', 'pg_temp'], trusted)).toBe(false);
    expect(isSafeSearchPath(['admin', 'public'], trusted)).toBe(false);
  });

  it('requires PUBLIC execute to be revoked in the same transaction', () => {
    expect(definerSafety(safe, trusted)).toBe(true);
    expect(definerSafety({ ...safe, publiclyExecutable: true }, trusted)).toBe(false);
    expect(definerSafety({ ...safe, createdWithRevokeInSameTransaction: false }, trusted)).toBe(false);
    expect(definerSafety({ ...safe, ownerIsSuperuser: true }, trusted)).toBe(false);
  });

  it('renders a statement with a pinned path and rejects dangerous extensions', () => {
    expect(safeDefinerStatement('admin', 'check_password')).toContain('pg_temp');
    expect(dangerousExtension('plpythonu')).toBe(true);
    expect(dangerousExtension('pgcrypto')).toBe(false);
  });
});
