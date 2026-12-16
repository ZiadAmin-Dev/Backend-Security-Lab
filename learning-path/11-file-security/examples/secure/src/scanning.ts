/**
 * Antivirus scanning is one layer, not a verdict of safety.
 *
 * A clean result means "no signature this engine knew at this moment". It
 * says nothing about the next zero-day, a malicious document the parser will
 * execute, or active content your own renderer will interpret. Keep the
 * upload, processing and delivery controls even for scanned files.
 *
 * A scan result needs an engine, a signature age and a decision; quarantine
 * anything unknown instead of treating silence as clean.
 */

export interface ScanResult {
  readonly status: 'clean' | 'infected' | 'unknown';
  readonly engine: string;
  readonly signatureAgeSeconds: number;
}

export function acceptAfterScan(result: ScanResult, maxSignatureAge: number): boolean {
  if (result.status !== 'clean') return false;
  if (result.engine === '') return false;
  // Stale signatures mean the "clean" answer is out of date. We trust the
  // engine's reported age, not a clock the caller can influence.
  return result.signatureAgeSeconds <= maxSignatureAge;
}

export function scanningDoesNotProve(): readonly string[] {
  return [
    'absence of zero-day or unknown malware',
    'safety of the file for your parser',
    'absence of active content in PDF or office files',
    'that a quarantined file can be released later without a new scan',
  ];
}
