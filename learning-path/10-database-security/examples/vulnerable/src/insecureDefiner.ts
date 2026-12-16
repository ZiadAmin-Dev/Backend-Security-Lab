/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * A privileged function with a writable schema early in search_path, callable
 * by PUBLIC. A caller can shadow the table it reads. Fake SQL strings only.
 */

export function definerSql(): string {
  return [
    'CREATE FUNCTION check_password(uname TEXT, pass TEXT)',
    'RETURNS BOOLEAN AS $$ SELECT (pwd = $2) FROM pwds $$',
    'LANGUAGE SQL SECURITY DEFINER', // no SET search_path: public and pg_temp come first
  ].join('\n');
}

export function executePrivileges(): string {
  // New functions grant EXECUTE to PUBLIC by default. Nobody revoked it.
  return 'GRANT EXECUTE ON FUNCTION check_password(TEXT, TEXT) TO PUBLIC';
}

export function loadExtension(extension: string): boolean {
  return extension.length > 0; // no review, no allowlist
}
