/**
 * Commands: never let input become shell text.
 *
 * The best defense is not calling a shell at all. Keep the executable fixed
 * in code, pass every argument in its own slot, and validate the values you
 * do accept. Quoting your way out with a blocklist still loses to argument
 * injection: escape `;` and the attacker sends `--help` instead.
 *
 * This module only *plans* a process. The runner in the tests is a fake that
 * records the plan. We never spawn anything in the lab.
 */

export interface ProcessPlan {
  readonly file: string;
  readonly args: readonly string[];
}

export interface ProcessRunner {
  run(plan: ProcessPlan): string;
}

const COMMANDS = {
  count: '/lab/bin/count-lines', // a fake path on purpose
} as const;

export function planProcess(kind: unknown, filename: unknown): ProcessPlan {
  // The caller does not choose the executable. Not even partly.
  if (kind !== 'count') throw new Error('Unknown command');
  // First character must be alphanumeric, so a value like `--option` cannot
  // be reinterpreted as a flag by the target program.
  if (typeof filename !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(filename)) {
    throw new Error('Invalid filename');
  }
  // `--` ends option parsing where the tool supports it. No shell, no string
  // interpolation, no metacharacters with special meaning.
  return { file: COMMANDS[kind], args: ['--', filename] };
}

export function runPlanned(runner: ProcessRunner, kind: unknown, filename: unknown): string {
  // Single entry point: you cannot reach the runner without a checked plan.
  return runner.run(planProcess(kind, filename));
}
