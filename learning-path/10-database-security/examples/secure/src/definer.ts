/**
 * `SECURITY DEFINER` runs a function as its owner — often a more powerful role.
 *
 * That is useful for a narrow, reviewed operation and dangerous for anything
 * that touches a name resolved through `search_path`. A caller who can create
 * a temporary table named `pwds` can make the function read *their* table
 * instead of the owner's. Put trusted schemas first and `pg_temp` last.
 *
 * New functions grant EXECUTE to PUBLIC by default, so revoke it in the same
 * transaction that creates the function — no window where everyone can call it.
 */

export interface DefinerConfig {
  readonly searchPath: readonly string[];
  readonly publiclyExecutable: boolean;
  readonly createdWithRevokeInSameTransaction: boolean;
  readonly ownerIsSuperuser: boolean;
}

export function isSafeSearchPath(path: readonly string[], trustedSchemas: readonly string[]): boolean {
  if (path[path.length - 1] !== 'pg_temp') return false;
  if (!trustedSchemas.every((schema) => path.includes(schema))) return false;
  // Nothing writable by the caller may come before the trusted schemas.
  return path.slice(0, -1).every((schema) => trustedSchemas.includes(schema));
}

export function definerSafety(config: DefinerConfig, trustedSchemas: readonly string[]): boolean {
  return (
    isSafeSearchPath(config.searchPath, trustedSchemas) &&
    !config.publiclyExecutable &&
    config.createdWithRevokeInSameTransaction &&
    !config.ownerIsSuperuser
  );
}

export function safeDefinerStatement(schema: string, functionName: string): string {
  // Shown as a model string; a real migration would parameterize identifiers
  // from a fixed allowlist and use `SET search_path = trusted, pg_temp`.
  return `CREATE FUNCTION ${schema}.${functionName}() SECURITY DEFINER SET search_path = ${schema}, pg_temp`;
}

export function dangerousExtension(extension: string): boolean {
  // Extensions can add executable functions and privileged behaviours. Only
  // allow ones you have reviewed and pinned.
  return ['plpythonu', 'plperlu', 'file_fdw', 'adminpack'].includes(extension.toLowerCase());
}
