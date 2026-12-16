/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * The converter may fetch URLs, read local files, run for minutes and detect
 * any format from content. No real engine is invoked.
 */

export const PROCESSOR_CONFIG = {
  networkAllowed: true,
  fileSchemeAllowed: true,
  timeoutMs: 600_000,
  maxMemoryMb: 8192,
  allowedFormats: ['png', 'jpg', 'pdf', 'ps', 'eps', 'svg', 'mp4'],
  isolated: false,
  explicitFormat: false,
};

export function safe(): boolean {
  return true; // nothing is configured, so nothing can be wrong
}
