/**
 * Secure lab configuration for Stage 00.
 *
 * This module does not start a server. It only resolves and validates the
 * configuration a local lab example is allowed to use.
 *
 * Security property: a training example is localhost-only by default and
 * refuses destination values that would expose it on other interfaces.
 */

export interface LabConfig {
  readonly host: string;
  readonly port: number;
  readonly debug: boolean;
  readonly label: string;
}

export class LabConfigError extends Error {
  override readonly name = 'LabConfigError';
}

const ALLOWED_HOSTS = new Set(['127.0.0.1', 'localhost']);
const MIN_PORT = 1;
const MAX_PORT = 65535;

export function resolveLabConfig(
  env: Record<string, string | undefined>,
): LabConfig {
  const host = env.LAB_HOST ?? '127.0.0.1';
  if (!ALLOWED_HOSTS.has(host)) {
    throw new LabConfigError(
      'LAB_HOST must be 127.0.0.1 or localhost for a local lab example.',
    );
  }

  const rawPort = env.LAB_PORT ?? '3000';
  const port = Number(rawPort);
  if (!Number.isInteger(port) || port < MIN_PORT || port > MAX_PORT) {
    throw new LabConfigError('LAB_PORT must be an integer from 1 to 65535.');
  }

  const label = env.LAB_LABEL ?? 'local-lab';
  if (label.trim().length === 0) {
    throw new LabConfigError('LAB_LABEL must not be empty.');
  }

  return {
    host,
    port,
    debug: env.LAB_DEBUG === 'true',
    label,
  };
}
