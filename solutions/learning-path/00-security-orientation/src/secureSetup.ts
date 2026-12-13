/**
 * Complete solution for the Stage 00 challenge exercise.
 *
 * This module replaces the fictional insecure setup snippet with a validated
 * configuration boundary. It does not start a server and never logs secrets.
 */

export interface SetupConfig {
  readonly host: '127.0.0.1' | 'localhost';
  readonly port: number;
  readonly debug: boolean;
}

export class SetupConfigError extends Error {
  override readonly name = 'SetupConfigError';
}

const ALLOWED_HOSTS = new Set(['127.0.0.1', 'localhost']);
const MIN_PORT = 1;
const MAX_PORT = 65535;

export function resolveSetupConfig(
  env: Record<string, string | undefined>,
): SetupConfig {
  const host = env.HOST ?? '127.0.0.1';
  if (!ALLOWED_HOSTS.has(host)) {
    throw new SetupConfigError('HOST must be 127.0.0.1 or localhost.');
  }

  const port = Number(env.PORT ?? '3000');
  if (!Number.isInteger(port) || port < MIN_PORT || port > MAX_PORT) {
    throw new SetupConfigError('PORT must be an integer from 1 to 65535.');
  }

  // Debug is off unless someone explicitly opts in.
  const debug = env.DEBUG === 'true';

  return { host, port, debug };
}

/** A startup message that contains only non-sensitive configuration. */
export function formatStartupMessage(config: SetupConfig): string {
  return `starting ${config.host} ${config.port} debug=${config.debug}`;
}
