/**
 * Processing an untrusted file can compromise the parser, not just storage.
 *
 * Image, PDF and document engines are full interpreters: they can fetch URLs,
 * read local files and even call other programs. Engine flags help, but the
 * reliable boundary is around the process — no network, no secrets, a fresh
 * sandbox per job, timeouts and resource limits, and an explicit input format
 * so content cannot be detected as something else.
 */

export interface ProcessorConfig {
  readonly networkAllowed: boolean;
  readonly fileSchemeAllowed: boolean;
  readonly timeoutMs: number;
  readonly maxMemoryMb: number;
  readonly allowedFormats: readonly string[];
  readonly isolated: boolean;
  readonly explicitFormat: boolean;
}

export function processorIsSafe(config: ProcessorConfig): boolean {
  return (
    !config.networkAllowed &&
    !config.fileSchemeAllowed &&
    config.isolated &&
    config.explicitFormat &&
    config.timeoutMs > 0 &&
    config.timeoutMs <= 10_000 &&
    config.maxMemoryMb > 0 &&
    config.maxMemoryMb <= 512
  );
}

export function withinResourceBudget(
  elapsedMs: number,
  memoryMb: number,
  config: ProcessorConfig,
): boolean {
  // A small input can declare huge dimensions. Input size alone is not a bound.
  return elapsedMs <= config.timeoutMs && memoryMb <= config.maxMemoryMb;
}

export function formatAllowed(format: string, config: ProcessorConfig): boolean {
  // Tell the engine the expected format; do not let it sniff a playlist or PS.
  return config.allowedFormats.includes(format.toLowerCase());
}

export function scanRequired(kind: 'image' | 'pdf' | 'office'): boolean {
  // The exact policy is a risk decision; here at least document formats need a scan.
  return kind !== 'image';
}
