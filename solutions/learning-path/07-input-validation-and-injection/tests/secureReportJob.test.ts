import { describe, expect, it } from 'vitest';
import {
  buildQuery,
  handleReportJob,
  parseRequest,
  planCount,
  renderReport,
  setRequestHeader,
  writeAuditLog,
  type ProcessPlan,
} from '../src/secureReportJob.js';

const good = {
  term: 'invoice',
  sort: 'amount',
  direction: 'DESC',
  filename: 'report-12.txt',
  displayName: 'Alice',
};
const runner = {
  run(plan: ProcessPlan): string {
    return JSON.stringify(plan);
  },
};

/**
 * One request, five consumers. Every test asks whether a value stayed a
 * value in each of those contexts — or quietly became an instruction.
 */
describe('Stage 07 challenge solution', () => {
  it('refuses invented fields, bad types and bad shapes', () => {
    expect(() => parseRequest({ ...good, role: 'admin' })).toThrow('Invalid request');
    expect(() => parseRequest({ ...good, term: 42 })).toThrow('Invalid request');
    expect(() => parseRequest({ term: 'x' })).toThrow('Invalid request');
    expect(parseRequest(good)).toMatchObject({ term: 'invoice', sort: 'amount' });
  });

  it('binds search values and maps sort structure from fixed choices', () => {
    const request = parseRequest({ ...good, term: "x' OR '1'='1" });
    const query = buildQuery(request, 'tenant-a');
    expect(query.text).not.toContain("OR '1'='1");
    expect(query.values).toContain("%x' OR '1'='1%");
    expect(query.text).toContain('ORDER BY amount_cents DESC');
  });

  it('never builds a shell string', () => {
    expect(planCount(parseRequest(good))).toEqual({
      file: '/lab/bin/count-lines',
      args: ['--', 'report-12.txt'],
    });
    expect(() => parseRequest({ ...good, filename: 'x; whoami' })).toThrow('Invalid request');
  });

  it('encodes output for its exact context', () => {
    const request = parseRequest({ ...good, displayName: '<img onerror=alert(1)>' });
    const html = renderReport(request);
    expect(html).toContain('&lt;img');
    expect(html).not.toContain('<img');
    expect(html).toContain('/reports/report-12.txt');
  });

  it('rejects CRLF in a header and redacts secrets in logs', () => {
    const headers: Record<string, string> = {};
    setRequestHeader(headers, 'abc-123');
    expect(headers['x-request-id']).toBe('abc-123');
    expect(() => setRequestHeader(headers, 'a\r\nX-Admin: 1')).toThrow('Unsafe header value');

    const request = parseRequest({ ...good, displayName: 'alice\nINFO fake event' });
    const line = writeAuditLog(request, 'lab_token', '2026-01-01T00:00:00Z');
    expect(line).not.toContain('lab_token');
    expect(line.split('\n')).toHaveLength(1);
    expect(line).toContain('\\n');
  });

  it('composes the whole job from the parsed value only', () => {
    const result = handleReportJob(good, 'tenant-a', runner, 'lab_token', 't');
    expect(result.query.values[0]).toBe('tenant-a');
    expect(JSON.parse(result.process)).toEqual({ file: '/lab/bin/count-lines', args: ['--', 'report-12.txt'] });
    expect(result.html).toContain('Alice');
    expect(result.headers['x-request-id']).toBe('report-12.txt');
    expect(result.log).not.toContain('lab_token');
    expect(() => handleReportJob({ ...good, term: "x'; DROP" }, 'tenant-a', runner, 't', 't')).not.toThrow();
  });
});
