# 05 — Command injection

## 1. The Problem

A report job counts lines in a file whose name comes from a request. The code builds `/usr/bin/count ${filename}`. The caller sends `notes.txt; whoami`, and the shell runs a second command after the first one. Escaping semicolons is not enough: the caller can send `--help`, or an option that makes the tool write a file somewhere else.

Command injection is severe because the process often runs with more privilege than the request deserves.

## 2. The Concept

There are two attacks here:

- **Command injection** — input becomes shell syntax through `;`, `|`, `&&`, backticks or `$()`.
- **Argument injection** — input becomes an extra *argument* to a legitimate program. No metacharacters needed.

The OWASP defenses, in order of preference:

1. **Avoid the OS command entirely.** Use a library call if one exists.
2. **If a process is unavoidable, do not use a shell.** Pass the executable and each argument as separate values.
3. **Validate both the command and the arguments.** The executable must be fixed in code. Arguments get an allowlist or a strict character set with a maximum length.

Use `--` where the tool supports it to end option parsing. Run with the lowest privileges that work. Require the first character of a filename to be alphanumeric so it cannot be read as a flag.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureProcess.ts`](../examples/vulnerable/src/insecureProcess.ts):

```ts
const command = `/lab/bin/count-lines ${filename}`;
return runner.run(command);
```

Why it fails: the runner receives one string. The shell will split it, and the caller's `;` becomes a command separator. There is no channel separating our words from theirs. Our lab runner only records the string — no real process is ever started.

## 4. Secure Solution

[`examples/secure/src/safeProcess.ts`](../examples/secure/src/safeProcess.ts):

```ts
return { file: COMMANDS[kind], args: ['--', filename] };
```

- The executable comes from a fixed map keyed by an internal choice. The caller cannot name a program.
- Arguments are separate slots in an object; there is no string for a metacharacter to matter in.
- The filename must start alphanumeric and match a bounded character set, so `--help` cannot become an option.
- `runPlanned` is the only path to the runner, and it requires a checked plan.

## 5. Verification

[`examples/secure/tests/safeProcess.test.ts`](../examples/secure/tests/safeProcess.test.ts) checks the fixed executable and argument slots, the rejection of `; whoami`, of `--help` and of a caller-chosen command. The vulnerable tests show the injected string being recorded verbatim.

**Key takeaways:** prefer library calls; never interpolate into a shell string; separate executable and arguments; validate the command and every argument; no real process runs in this lab.

Diagram: [05 — Commands](../diagrams/05-command.md). Sources: [OWASP OS Command Injection Defense Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/OS_Command_Injection_Defense_Cheat_Sheet.html), [CWE-77](https://cwe.mitre.org/data/definitions/77.html).
