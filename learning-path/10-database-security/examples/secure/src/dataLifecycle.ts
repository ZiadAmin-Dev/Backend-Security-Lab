/**
 * Backups, replicas, exports and logs are all copies of your data. Each copy
 * needs the same classification and its own access control. An encrypted
 * backup nobody has ever restored is a hope, not a backup.
 */

export interface BackupConfig {
  readonly encrypted: boolean;
  readonly accessRestricted: boolean;
  readonly restoreTested: boolean;
}

export function backupIsTrustworthy(config: BackupConfig): boolean {
  return config.encrypted && config.accessRestricted && config.restoreTested;
}

export function replicaIsSafe(config: {
  readOnly: boolean;
  tls: boolean;
  separateCredentials: boolean;
}): boolean {
  // A replica with the production credential or plaintext replication is
  // another production database in a different place.
  return config.readOnly && config.tls && config.separateCredentials;
}

const SECRET_PARAMS = new Set(['password', 'token', 'apikey', 'ssn', 'email']);

export function redactQueryLog(statement: string, params: Readonly<Record<string, unknown>>): string {
  // Log the shape and the safe parameters. Never log values from secret keys.
  const safe: Record<string, string> = {};
  for (const [key, value] of Object.entries(params)) {
    safe[key] = SECRET_PARAMS.has(key.toLowerCase()) ? '[REDACTED]' : String(value).slice(0, 100);
  }
  return `${statement} ${JSON.stringify(safe)}`;
}

export function exportAllowed(role: string, approved: boolean): boolean {
  // Exports are a data flow, not a query. Require a reviewing role and an
  // approval record before any bulk read leaves the system.
  return role === 'reporting' && approved;
}

export function auditEvent(action: string, actor: string, result: 'success' | 'denied'): string {
  // Structured, bounded, no payloads. Details belong in protected storage.
  return JSON.stringify({ action: action.slice(0, 60), actor: actor.slice(0, 60), result });
}
