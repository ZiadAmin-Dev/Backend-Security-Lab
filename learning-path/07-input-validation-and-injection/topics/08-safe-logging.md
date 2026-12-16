# 08 — Safe logging

## 1. The Problem

A login event is written as `INFO login name=${name} token=${token}`. A caller uses the display name `alice\nINFO admin deleted every user`, and the log now shows a second event that looks like it came from the system. The same line contains a live bearer token, so anyone who can read logs can replay the session.

Logs are an output format. Untrusted data written into the wrong format becomes a new instruction — and a second credential store.

## 2. The Concept

**Log injection** happens when untrusted data enters a line-based log without escaping. CR and LF let the caller start a new entry under a chosen identity. The defenses:

- use a structured format such as JSON instead of hand-built text;
- encode or escape control characters so one event stays one line;
- bound the length of any field taken from input;
- redact secrets by field name — passwords, tokens, authorization headers, API keys;
- treat rejected input as metadata, not verbatim payload; log the failure with bounded context.

Stage 16 goes deeper into which events to record, correlation, integrity and retention. Here the point is narrower: a log line is a destination with its own rules.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureLogging.ts`](../examples/vulnerable/src/insecureLogging.ts):

```ts
return `INFO login name=${name} token=${token}\n`;
```

Why it fails: one input can write two lines, and the token is stored in plain text. Fake values only — no real credential is used in the lab.

## 4. Secure Solution

[`examples/secure/src/safeLogging.ts`](../examples/secure/src/safeLogging.ts):

```ts
return JSON.stringify({ at, event: sanitizeFields(fields) });
```

- `sanitizeFields` checks field names case-insensitively against a secret list and returns `[REDACTED]`. Nothing with those names leaves in plain text.
- CR and LF become visible `\\r` and `\\n` escapes. The JSON still parses, and one event occupies one physical line.
- Each value is bounded to 200 characters so a single field cannot flood the log.
- `logEvent` passes a timestamp in explicitly, keeping the test deterministic and the format structured.

## 5. Verification

[`examples/secure/tests/safeLogging.test.ts`](../examples/secure/tests/safeLogging.test.ts) proves a hostile name stays on one line, that `password`, `Authorization` and `token` values are absent, that useful context survives, and that a long field is truncated. The vulnerable tests show the forged second event and the token in the line.

**Key takeaways:** structured logs; escape control characters; bound field sizes; redact by name; log validation failures with safe context. Never log raw request bodies containing secrets.

Diagram: [08 — Logging](../diagrams/08-logging.md). Sources: [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html), [CWE-117](https://cwe.mitre.org/data/definitions/117.html).
