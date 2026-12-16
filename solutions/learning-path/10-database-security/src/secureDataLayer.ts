/**
 * Challenge solution — a repaired data access layer.
 *
 * One read crosses SQL privileges, row security, tenant context, field masking
 * and query limits. The database rejects the wrong operations itself; these
 * functions model that decision so it can be tested without a server. Every
 * value is synthetic.
 */

export interface AccessRequest {
  readonly role: string;
  readonly operation: 'SELECT' | 'DELETE' | 'DROP';
  readonly rowTenant: string;
  readonly rowOwner: string;
  readonly sessionTenant: string;
  readonly userId: string;
  readonly limit?: unknown;
}

export interface AccessDecision {
  readonly allowed: boolean;
  readonly status: number;
  readonly reason: string;
  readonly limit: number;
}

const ROLE_PRIVILEGES: Readonly<Record<string, readonly string[]>> = {
  app: ['SELECT', 'DELETE'],
  reporting: ['SELECT'],
  migration: ['DROP'],
};

const MAX_LIMIT = 100;

export function decideAccess(request: AccessRequest): AccessDecision {
  const privileges = ROLE_PRIVILEGES[request.role] ?? [];
  if (!privileges.includes(request.operation)) {
    // The database account itself lacks the privilege. No app-layer check can
    // make this safe; the grant is the control.
    return { allowed: false, status: 403, reason: 'privilege denied', limit: 0 };
  }
  if (request.rowTenant !== request.sessionTenant) {
    // RLS with FORCE applies even to an owner. A cross-tenant row is invisible.
    return { allowed: false, status: 404, reason: 'row not visible', limit: 0 };
  }
  if (request.operation === 'DELETE' && request.rowOwner !== request.userId) {
    return { allowed: false, status: 404, reason: 'row not owned', limit: 0 };
  }
  const requested = request.limit;
  const limit = typeof requested === 'number' && requested >= 1
    ? Math.min(requested, MAX_LIMIT)
    : MAX_LIMIT;
  return { allowed: true, status: 200, reason: 'allowed', limit };
}

export function createPooledConnection() {
  let tenant: string | null = null;
  function setTenant(value: string): void { tenant = value; }
  function release(): void { tenant = null; } // always, including on error
  function visibleRows(rows: readonly { tenant: string }[]): readonly { tenant: string }[] {
    if (tenant === null) return [];
    return rows.filter((row) => row.tenant === tenant);
  }
  return { setTenant, release, visibleRows, currentTenant: () => tenant };
}

export function redactLog(params: Readonly<Record<string, unknown>>): string {
  const secrets = new Set(['password', 'token', 'email', 'ssn']);
  const safe: Record<string, string> = {};
  for (const [key, value] of Object.entries(params)) {
    safe[key] = secrets.has(key.toLowerCase()) ? '[REDACTED]' : String(value).slice(0, 100);
  }
  return JSON.stringify(safe);
}

export function backupAcceptable(config: {
  encrypted: boolean; restricted: boolean; restoreTested: boolean;
}): boolean {
  return config.encrypted && config.restricted && config.restoreTested;
}
