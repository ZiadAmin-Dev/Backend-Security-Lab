/**
 * Request smuggling is a disagreement about where one request ends. One side
 * reads Content-Length, the other reads Transfer-Encoding, and the leftover
 * bytes become a request the attacker never sent through the front end.
 *
 * We remove the ambiguity: reject both headers together, reject obfuscated
 * spellings, and read every body even when the endpoint ignores it. This
 * models header decisions — no real HTTP server is started.
 */

export interface HeaderLine {
  name: string;
  value: string;
}

export type FramingDecision =
  | { framing: 'length'; length: number }
  | { framing: 'chunked' }
  | { framing: 'none' }
  | { framing: 'reject'; reason: string };

export function framingDecision(headers: readonly HeaderLine[]): FramingDecision {
  for (const header of headers) {
    // A space before the colon or a folded next line hides a header from one
    // parser while the other still reads it.
    if (/^\s|\s$/.test(header.name) || /^[\t ]/.test(header.value)) {
      return { framing: 'reject', reason: 'Obfuscated header name or folding' };
    }
    if (/[\r\n\u0000]/.test(header.name) || /[\r\n\u0000]/.test(header.value)) {
      return { framing: 'reject', reason: 'Control character in header' };
    }
  }

  const lower = (name: string): string => name.toLowerCase();
  const lengths = headers.filter((header) => lower(header.name) === 'content-length');
  const encodings = headers.filter((header) => lower(header.name) === 'transfer-encoding');

  if (lengths.length > 0 && encodings.length > 0) {
    return { framing: 'reject', reason: 'Content-Length and Transfer-Encoding together' };
  }
  if (encodings.length > 1) return { framing: 'reject', reason: 'Multiple Transfer-Encoding headers' };
  if (encodings.length === 1) {
    const codings = (encodings[0]!.value.split(',').map((part) => part.trim().toLowerCase()));
    if (codings.at(-1) !== 'chunked' || codings.some((coding) => coding === '')) {
      return { framing: 'reject', reason: 'Transfer-Encoding must end in chunked' };
    }
    return { framing: 'chunked' };
  }
  if (lengths.length > 1) return { framing: 'reject', reason: 'Multiple Content-Length headers' };
  if (lengths.length === 1) {
    const raw = lengths[0]!.value;
    if (!/^\d+$/.test(raw)) return { framing: 'reject', reason: 'Invalid Content-Length' };
    const length = Number(raw);
    if (!Number.isSafeInteger(length)) return { framing: 'reject', reason: 'Content-Length out of range' };
    return { framing: 'length', length };
  }
  return { framing: 'none' };
}

const CONNECTION_SPECIFIC = new Set([
  'connection',
  'keep-alive',
  'proxy-connection',
  'transfer-encoding',
  'upgrade',
]);

/** A downgrade to HTTP/1.1 must not let HTTP/2 fields decide framing. */
export function h2DowngradeSafe(headers: readonly HeaderLine[], dataLength: number): boolean {
  let declaredLength: number | undefined;
  for (const header of headers) {
    const name = lowerName(header.name);
    // Check the original spelling: RFC 9113 requires lowercase field names.
    if (!/^[a-z0-9-]+$/.test(header.name)) return false;
    if (/[\r\n\u0000]/.test(header.value)) return false;
    if (/^\s|\s$/.test(header.value)) return false;
    if (CONNECTION_SPECIFIC.has(name)) return false;
    if (name === 'te' && header.value.trim().toLowerCase() !== 'trailers') return false;
    if (name === 'content-length') {
      if (!/^\d+$/.test(header.value) || declaredLength !== undefined) return false;
      declaredLength = Number(header.value);
    }
  }
  return declaredLength === undefined || declaredLength === dataLength;
}

function lowerName(name: string): string {
  return name.toLowerCase();
}

/** Always drain the body; close on a framing error instead of reusing the socket. */
export function bodyHandling(decision: FramingDecision): { readBody: boolean; closeConnection: boolean } {
  if (decision.framing === 'reject') return { readBody: false, closeConnection: true };
  return { readBody: true, closeConnection: false };
}
