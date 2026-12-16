/**
 * Challenge solution — the repaired report job.
 *
 * One request feeds five interpreters: a JSON body, SQL, a process, HTML and
 * a log line. The fix is not one magic sanitizer. It is a different decision
 * at each hop: a strict schema at the boundary, a parameterized query, a fixed
 * executable with argument slots, encoded output, and a structured log.
 *
 * Fake tenant, fake token, fake runner. Nothing is spawned or contacted.
 */

import { z } from 'zod';

const requestSchema = z.strictObject({
  term: z.string().min(1).max(100),
  sort: z.enum(['created', 'amount']).default('created'),
  direction: z.enum(['ASC', 'DESC']).default('ASC'),
  filename: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/),
  displayName: z.string().min(1).max(80),
});

export type ReportRequest = z.infer<typeof requestSchema>;

export interface QueryPlan {
  readonly text: string;
  readonly values: readonly unknown[];
}

export interface ProcessPlan {
  readonly file: string;
  readonly args: readonly string[];
}

export interface ProcessRunner {
  run(plan: ProcessPlan): string;
}

const COLUMNS = {
  created: 'created_at',
  amount: 'amount_cents',
} as const;

const HTML_TEXT: Record<string, string> = {
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => HTML_TEXT[character] ?? character);
}

export function parseRequest(input: unknown): ReportRequest {
  // Strict object: an invented field is refused, not silently bound. One
  // generic error keeps our schema out of the attacker's hands.
  const result = requestSchema.safeParse(input);
  if (!result.success) throw new Error('Invalid request');
  return result.data;
}

export function buildQuery(request: ReportRequest, tenantId: string): QueryPlan {
  // Structure from our map, data in values. No request text reaches the SQL
  // string — even though the term already passed a schema check.
  return {
    text: `SELECT id FROM orders WHERE tenant_id = $1 AND description ILIKE $2 ORDER BY ${COLUMNS[request.sort]} ${request.direction}`,
    values: [tenantId, `%${request.term}%`],
  };
}

export function planCount(request: ReportRequest): ProcessPlan {
  // Fixed executable, separate argument slots, `--` to end option parsing.
  return { file: '/lab/bin/count-lines', args: ['--', request.filename] };
}

export function renderReport(request: ReportRequest): string {
  // Fixed template source. Display name is HTML text; the filename in a URL
  // gets percent encoding instead. No context reuses another's rules.
  return `<p>Report for ${escapeHtml(request.displayName)}</p><a href="/reports/${encodeURIComponent(request.filename)}">download</a>`;
}

export function setRequestHeader(headers: Record<string, string>, value: string): void {
  if (/[\r\n\u0000]/.test(value) || value.length > 200) throw new Error('Unsafe header value');
  headers['x-request-id'] = value;
}

export function writeAuditLog(request: ReportRequest, token: string, at: string): string {
  // The token is a secret by name, so it never appears. The display name is
  // untrusted, so CR/LF become visible escapes and the field is bounded.
  return JSON.stringify({
    at,
    event: {
      term: request.term.slice(0, 100),
      displayName: escapeHtml(request.displayName).replace(/[\r\n]/g, '\\n').slice(0, 200),
      token: '[REDACTED]',
    },
  });
}

export function handleReportJob(
  input: unknown,
  tenantId: string,
  runner: ProcessRunner,
  token: string,
  at: string,
) {
  // Every consumer sees only the parsed value — never the original body.
  const request = parseRequest(input);
  const headers: Record<string, string> = {};
  setRequestHeader(headers, request.filename);
  return {
    query: buildQuery(request, tenantId),
    process: runner.run(planCount(request)),
    html: renderReport(request),
    headers,
    log: writeAuditLog(request, token, at),
  };
}
