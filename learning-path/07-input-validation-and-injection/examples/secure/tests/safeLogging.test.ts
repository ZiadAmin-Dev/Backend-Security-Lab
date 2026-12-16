import { describe, expect, it } from 'vitest';
import { logEvent, sanitizeFields } from '../src/safeLogging.js';

/**
 * A log line is an output format. These tests make sure one input value can
 * never write two events, and that a credential never lands in the file.
 */
describe('safe logging', () => {
  it('keeps one event on one line', () => {
    const line = logEvent({ name: 'alice\nINFO fake admin event' }, '2026-01-01T00:00:00Z');
    expect(line.split('\n')).toHaveLength(1);
    // The newline is visible as an escape, not an actual line break.
    expect(line).toContain('\\n');
    const parsed = JSON.parse(line) as { event: { name: string } };
    expect(parsed.event.name).toContain('\\n');
  });

  it('redacts secrets by field name', () => {
    const line = logEvent(
      { password: 'hunter2', Authorization: 'Bearer abc', token: 'lab_token', term: 'shoes' },
      't',
    );
    expect(line).not.toContain('hunter2');
    expect(line).not.toContain('Bearer abc');
    expect(line).not.toContain('lab_token');
    expect(line).toContain('[REDACTED]');
    // Useful context survives.
    expect(line).toContain('shoes');
  });

  it('bounds a runaway field', () => {
    const fields = sanitizeFields({ name: 'x'.repeat(500) });
    expect(fields['name']?.length).toBe(200);
  });
});
