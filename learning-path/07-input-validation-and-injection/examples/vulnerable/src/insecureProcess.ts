/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * A filename is interpolated into a shell string. The `;` ends our command
 * and the attacker's begins. Nothing here spawns a real process — a fake
 * runner records the string we would have handed to the shell. Lab only.
 */

export interface ShellRunner {
  run(command: string): string;
}

export function countLines(filename: string, runner: ShellRunner): string {
  // `notes.txt; whoami` becomes two commands. Quoting by hand would still
  // lose to argument injection: `--help` needs no metacharacters at all.
  const command = `/lab/bin/count-lines ${filename}`;
  return runner.run(command);
}

export function acceptCommand(name: string): boolean {
  // The caller even gets to choose which executable we run. "Internal" code
  // paths are not a permission check.
  return name.length > 0;
}
