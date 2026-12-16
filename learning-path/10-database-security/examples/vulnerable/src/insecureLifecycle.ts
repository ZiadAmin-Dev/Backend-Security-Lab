/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * An untested plaintext backup, a replica with production credentials, query
 * logs full of secrets and exports anyone can run. Fake values only.
 */

export function backupReady(): boolean {
  // No encryption, no restore test, broad filesystem permissions.
  return true;
}

export function replicaConfig(): { readOnly: boolean; tls: boolean; separateCredentials: boolean } {
  return { readOnly: false, tls: false, separateCredentials: false };
}

export function logQuery(params: Record<string, unknown>): string {
  return JSON.stringify(params); // password, token and email in plaintext
}

export function exportAllowed(_role: string, _approved: boolean): boolean {
  return true; // no approval, no role check
}
