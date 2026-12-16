/**
 * Logs are an output format too — and attackers read them.
 *
 * If you write a raw value into a line-based log, `\n` lets the caller invent
 * a whole new event under someone else's name. Secrets in the same line turn
 * your log store into another credential store.
 *
 * So: structured JSON, bounded field lengths, CR/LF escaped, and a redaction
 * list checked by name. This is Stage 07's slice; Stage 16 goes deeper into
 * security events, correlation and retention.
 */

const SECRET_KEYS = new Set(['password', 'token', 'authorization', 'apikey', 'secret']);

const MAX_FIELD_LENGTH = 200;

export function sanitizeFields(fields: Readonly<Record<string, unknown>>): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(fields)) {
    // Case-insensitive check so `Password` and `password` both get masked.
    if (SECRET_KEYS.has(key.toLowerCase())) {
      result[key] = '[REDACTED]';
      continue;
    }
    const text = typeof value === 'string' ? value : String(value);
    // Visible escapes keep the value readable while guaranteeing one event
    // stays one line. The length bound stops a log-flooding field.
    result[key] = text
      .replace(/\r/g, '\\r')
      .replace(/\n/g, '\\n')
      .slice(0, MAX_FIELD_LENGTH);
  }
  return result;
}

export function logEvent(
  fields: Readonly<Record<string, unknown>>,
  at: string,
): string {
  // JSON is a structure, not a hand-built line. One event, one JSON object.
  return JSON.stringify({ at, event: sanitizeFields(fields) });
}
