/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * Missing nosniff, an obsolete framing value that modern browsers ignore, and
 * JSON served as HTML. Headers are only hints — here even the hints are wrong.
 */

export function headers(): Record<string, string> {
  return {
    // ALLOW-FROM no longer works in modern browsers. Where it is ignored,
    // the page can be framed by anyone — the defense silently disappears.
    'X-Frame-Options': 'ALLOW-FROM https://friend.test',
  };
}

export function jsonResponse(payload: unknown): {
  readonly headers: Record<string, string>;
  readonly body: string;
} {
  // The body is JSON but the label says HTML. A browser that sniffs or embeds
  // this response can parse markup from it.
  return { headers: { 'Content-Type': 'text/html' }, body: JSON.stringify(payload) };
}
