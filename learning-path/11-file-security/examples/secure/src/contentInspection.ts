/**
 * Magic bytes inspect what the file actually is, not what the caller said.
 *
 * A signature check is still only one layer: a polyglot or a file with active
 * content can carry a valid signature. For images we decode and re-encode,
 * dropping metadata. For PDFs we remove JavaScript, launch actions and
 * embedded files — a valid `%PDF` header says nothing about active content.
 *
 * All byte arrays here are synthetic fixtures.
 */

const SIGNATURES: Readonly<Record<string, readonly number[]>> = {
  png: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
  jpg: [0xff, 0xd8, 0xff],
  pdf: [0x25, 0x50, 0x44, 0x46, 0x2d],
};

export function detectType(bytes: Uint8Array): string | null {
  for (const [type, signature] of Object.entries(SIGNATURES)) {
    if (signature.every((byte, index) => bytes[index] === byte)) return type;
  }
  return null;
}

export function matchedDeclaredType(detected: string | null, declared: string | undefined): boolean {
  // Failing closed: unknown content is never accepted as the declared type.
  if (detected === null || declared === undefined) return false;
  return declared === `image/${detected}` || declared === `application/${detected}`;
}

export function reencodeMarker(): string {
  // Model of decode-and-re-encode: metadata and embedded payloads are dropped.
  // A real implementation uses an up-to-date library with restricted formats,
  // resource limits and a sandbox.
  return 're-encoded image without metadata';
}

export function pdfHasActiveContent(text: string): boolean {
  // Extension and signature checks cannot see these. Content disarm and
  // reconstruct (CDR) removes them before another user opens the file.
  return /\/JavaScript|\/Launch|\/EmbeddedFile|\/AA\b/i.test(text);
}

export function quarantine(reason: string): { status: string; reason: string } {
  // Unknown or suspicious content is held, not served.
  return { status: 'quarantined', reason };
}
