import { describe, expect, it } from 'vitest';
import { definerSql, executePrivileges, loadExtension } from '../src/insecureDefiner.js';

/** A privileged function that trusts search_path and lets everybody call it. */
describe('vulnerable SECURITY DEFINER (demonstration only)', () => {
  it('has no pinned search_path', () => {
    expect(definerSql()).not.toContain('search_path');
    expect(definerSql()).toContain('SECURITY DEFINER');
  });

  it('leaves PUBLIC execute in place', () => {
    expect(executePrivileges()).toContain('TO PUBLIC');
  });

  it('loads any extension', () => {
    expect(loadExtension('plpythonu')).toBe(true);
  });
});
