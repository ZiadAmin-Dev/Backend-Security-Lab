/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * This module demonstrates an insecure lab configuration decision. It does not
 * start a server. Run it only inside the isolated local lab. Never deploy it.
 *
 * The weakness: configuration is accepted without validation, and the default
 * host is 0.0.0.0, which means "all network interfaces" rather than localhost.
 */

export interface LabConfig {
  readonly host: string;
  readonly port: number;
  readonly debug: boolean;
  readonly label: string;
}

export function resolveLabConfig(
  env: Record<string, string | undefined>,
): LabConfig {
  return {
    // Insecure default: binds to every interface on the machine.
    host: env.LAB_HOST ?? '0.0.0.0',

    // No validation: a typo silently becomes NaN.
    port: Number(env.LAB_PORT ?? 3000),

    // Debug flag accepted from the environment without an explicit boundary.
    debug: env.LAB_DEBUG === 'true',

    // No check that the example is clearly marked as vulnerable.
    label: env.LAB_LABEL ?? 'unlabelled-demo',
  };
}
