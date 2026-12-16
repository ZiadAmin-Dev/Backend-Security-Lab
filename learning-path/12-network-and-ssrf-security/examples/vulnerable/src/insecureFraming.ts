/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * When both framing headers are present, Content-Length wins. Obfuscated
 * header names are ignored, bodies on bodyless endpoints are left unread,
 * and connections are reused after a framing error.
 */

export interface HeaderLine {
  name: string;
  value: string;
}

export function pickFraming(headers: readonly HeaderLine[]): string {
  const contentLength = headers.find((header) => header.name.toLowerCase() === 'content-length');
  if (contentLength !== undefined) return `length:${contentLength.value}`;
  const encoding = headers.find((header) => header.name.toLowerCase() === 'transfer-encoding');
  return encoding !== undefined ? 'chunked' : 'none';
}

export function reuseAfterError(): boolean {
  return true; // the leftover bytes become the next request on this socket
}
