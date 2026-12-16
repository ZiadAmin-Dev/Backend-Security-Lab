import { describe, expect, it } from 'vitest';
import { writeLog } from '../src/insecureLogging.js';

/** Watch one request produce two events, with a live credential in the file. */
describe('vulnerable logging (demonstration only)', () => {
  it('a newline writes a fake event from a different identity', () => {
    const line = writeLog('alice\nINFO fake admin event', 'lab_token');
    expect(line.split('\n').length).toBeGreaterThan(1);
    expect(line).toContain('fake admin event');
  });

  it('the token lands in the log in plain text', () => {
    expect(writeLog('alice', 'lab_token')).toContain('lab_token');
  });
});
