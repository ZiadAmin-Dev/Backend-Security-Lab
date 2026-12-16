/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * The name is pasted into template source, then the rendered HTML is pasted
 * into a page. Two contexts, zero encoding. A header value is copied verbatim
 * too, so `\r\n` lets the caller add a header of their own.
 */

export function renderGreeting(name: string): string {
  // Source built from input: `{{7*7}}` is not a name, it is template code to
  // an engine that parses strings. Here we also interpolate raw HTML, so
  // `<img onerror=...>` becomes markup instead of text.
  const source = `<p>Hello ${name}</p>`;
  return source;
}

export function applyHeader(target: Record<string, string>, name: string, value: string): void {
  // `value` with CRLF ends this header and starts another. No check, no
  // encoding, no allowlist on the name either.
  target[name] = value;
}
