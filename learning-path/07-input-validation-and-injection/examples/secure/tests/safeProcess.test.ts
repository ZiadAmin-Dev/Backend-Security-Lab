import { describe, expect, it } from 'vitest';
import { runPlanned, type ProcessPlan } from '../src/safeProcess.js';

/**
 * The fake runner records the plan instead of starting a process. That is the
 * whole point: there is no command string anywhere for a metacharacter to
 * live in. Lab safety and the security control are the same design here.
 */
const recorded: ProcessPlan[] = [];
const runner = {
  run(plan: ProcessPlan): string {
    recorded.push(plan);
    return JSON.stringify(plan);
  },
};

describe('safe process execution', () => {
  it('records a fixed executable and separate argument slots', () => {
    const result = JSON.parse(runPlanned(runner, 'count', 'notes.txt')) as ProcessPlan;
    expect(result.file).toBe('/lab/bin/count-lines');
    expect(result.args).toEqual(['--', 'notes.txt']);
  });

  it('refuses shell metacharacters because there is no shell to speak of', () => {
    expect(() => runPlanned(runner, 'count', 'notes.txt; whoami')).toThrow('Invalid filename');
    expect(recorded).toHaveLength(1); // only the earlier valid plan was recorded
  });

  it('refuses option-looking values and commands the caller chose', () => {
    expect(() => runPlanned(runner, 'count', '--help')).toThrow('Invalid filename');
    expect(() => runPlanned(runner, 'sh', 'notes.txt')).toThrow('Unknown command');
  });
});
