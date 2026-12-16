import { describe, expect, it } from 'vitest';
import { acceptCommand, countLines, type ShellRunner } from '../src/insecureProcess.js';

/** The fake runner records the shell string. No real process is started. */
const seen: string[] = [];
const runner: ShellRunner = {
  run(command: string): string {
    seen.push(command);
    return 'ok';
  },
};

describe('vulnerable command construction (demonstration only)', () => {
  it('a semicolon turns one command into two', () => {
    expect(countLines('notes.txt; whoami', runner)).toBe('ok');
    // The shell would have run `whoami` after our command finished.
    expect(seen[0]).toBe('/lab/bin/count-lines notes.txt; whoami');
  });

  it('the caller even chooses the executable', () => {
    expect(acceptCommand('sh')).toBe(true);
  });
});
