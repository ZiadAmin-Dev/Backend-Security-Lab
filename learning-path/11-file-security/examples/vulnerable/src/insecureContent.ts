/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * A `%PDF` header is treated as proof the document is harmless. Active content
 * and metadata are never inspected. Synthetic bytes only.
 */

export function looksLikePdf(bytes: Uint8Array): boolean {
  return bytes[0] === 0x25 && bytes[1] === 0x50; // '%P' and nothing else
}

export function hasActiveContent(_text: string): boolean {
  // JavaScript actions, launch actions and embedded files sail through.
  return false;
}
