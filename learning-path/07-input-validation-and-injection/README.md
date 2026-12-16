# Stage 07 — Input Validation, Data Handling, and Injection

**Status:** Published — tests run; learner completion not recorded.
**Goal:** Safely process untrusted input so attackers cannot change the meaning of commands, queries, templates or data operations.
**Prerequisites:** [Stage 01](../01-web-and-network-foundations/README.md), [Stage 02](../02-typescript-node-security/README.md), [Stage 03](../03-threat-modeling/README.md).
**Estimated time:** 150–180 minutes.

## Secure versus insecure — the core idea

We build **two versions of every important decision** in this stage. That is not because one file is "good" and the other "bad" — it is because a security theory only becomes real when you can point at the exact line that breaks it and the exact line that fixes it. The insecure file shows the root cause in isolation; the secure file shows the mitigation with its assumptions exposed.

The theory behind every pair is the same:

1. **Find the boundary.** Where does a value cross from untrusted to trusted? A body, a sort choice, a filename, a display name — each is a claim, not a fact.
2. **Name the root cause, not the symptom.** "All orders were returned" is a symptom. "The term was concatenated into SQL text" is the root cause.
3. **State attacker capability.** Add a quote, add an operator, add a semicolon, add template syntax, add a newline, add a field.
4. **Explain the mitigation mechanism.** Strict schemas, parameters, identifier maps, argument slots, per-context encoding and structured logs — and *why* each breaks the attack.
5. **Admit the limits.** No real database, shell, XML parser or browser. Validation does not replace authorization or output encoding.
6. **Show the proof.** The test that fails on the insecure version and passes on the secure one.

| Topic | Insecure file | Secure file | Root cause in one line | Topic note |
|---|---|---|---|---|
| Input handling | `insecureValidation.ts` | `inputHandling.ts` | Assertion and blocklist replace real checks | [01 — Untrusted input](topics/01-untrusted-input.md) |
| Runtime schemas | `insecureValidation.ts` | `schemas.ts` | Unknown fields accepted at the boundary | [02 — Runtime schemas](topics/02-runtime-schemas.md) |
| SQL injection | `insecureSqlQuery.ts` | `sqlQuery.ts` | Values and identifiers concatenated into SQL | [03 — SQL](topics/03-sql-injection.md) |
| NoSQL injection | `insecureNoSqlQuery.ts` | `nosqlQuery.ts` | Request body spread into a query object | [04 — NoSQL](topics/04-nosql-injection.md) |
| Command injection | `insecureProcess.ts` | `safeProcess.ts` | Filename interpolated into a shell string | [05 — Commands](topics/05-command-injection.md) |
| Templates and encoding | `insecureTemplate.ts` | `templates.ts` | Input became template source; output had no context | [06 — Templates](topics/06-templates-and-encoding.md) |
| Other interpreters | `insecureStructured.ts` | `structured.ts` | LDAP, XPath, XML and headers built from raw input | [07 — Other interpreters](topics/07-other-interpreters.md) |
| Safe logging | `insecureLogging.ts` | `safeLogging.ts` | Raw line accepted newlines and secrets | [08 — Safe logging](topics/08-safe-logging.md) |

Read the stage README for the map and the shared theory; open a topic note when you want the full explanation of one pair. This two-layer shape is recorded in [ADR-0010](../../docs/design-decisions/ADR-0010-two-layer-stage-documentation.md).

## 1. Stage Overview

This stage teaches how to keep data and instructions in separate channels. It matters because most backend flaws begin at a trust boundary, and the same input can be harmless in one context and an instruction in the next. After it, the learner can choose the right control for each hop and explain why one sanitizer cannot cover them all.

## 2. Prerequisites

Stage 01 for HTTP structure; Stage 02 for the lesson that TypeScript types are not runtime validation; Stage 03 for entry points and trust boundaries. Authorization is Stage 06 — a safe query is not an entitled one.

## 3. Learning Objectives

- Distinguish validation, normalization, sanitization and context-aware output encoding.
- Apply strict Zod schemas at boundaries and reject unexpected fields.
- Explain the root cause of SQL, NoSQL, command, LDAP, XPath, XXE, SSTI, header and log injection.
- Use parameterized queries and allowlisted dynamic identifiers.
- Build process plans with fixed executables and separate argument slots.
- Render fixed templates with encoding chosen per output context.
- Bound request size and regex complexity, and write structured, redacted logs.

## 4. Topics and Subtopics

Eight topic notes carry the depth: [input handling](topics/01-untrusted-input.md), [schemas](topics/02-runtime-schemas.md), [SQL](topics/03-sql-injection.md), [NoSQL](topics/04-nosql-injection.md), [commands](topics/05-command-injection.md), [templates](topics/06-templates-and-encoding.md), [other interpreters](topics/07-other-interpreters.md), [logging](topics/08-safe-logging.md). Each explains the concept, why it matters, the failure mode, the mechanism, attacker impact, mitigation and limits.

## 5. Practical Backend Context

Eight focused secure modules and seven vulnerable modules, all in memory with fake tenants, tokens and filenames. No real subprocess, database, XML parser or network service is contacted; the process runner records a plan instead. Zod 4.6.7 is the only added dependency. Diagrams are split into an [index](diagrams/README.md) and eight focused flows.

## 6. Practical Labs and Implementation Plan

Labs 1–4 map to the stage README's plan: validation boundary, SQL injection and identifier allowlisting, command and template injection, and log injection with size limits. The remaining modules cover NoSQL, LDAP/XPath/XXE/headers. Each has a vulnerable example, a secure implementation and negative tests. The design exercise asks the learner to map every entry point to its validation or encoding strategy. Do not build one giant application.

## 7. Testing and Verification

Run `npm install`, `npm test`, `npm run typecheck`. The 49 tests across 15 files prove that hostile text stays in values, operators are refused, no shell string is produced, template syntax stays literal, CRLF is rejected and secrets are redacted. They prove the modelled cases only — not a real database driver, browser or XML parser.

## 8. Common Mistakes and Misconceptions

Assuming an ORM prevents all injection; thinking parameters make dynamic identifiers safe; sanitizing once at input and reusing the value in another output context; building shell commands from request text; trusting a blocklist; logging raw bodies containing secrets; treating a passed schema as authorization.

## 9. References

[OWASP Injection Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Injection_Prevention_Cheat_Sheet.html), [Input Validation](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html), [SQL Injection Prevention](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html), [OS Command Injection Defense](https://cheatsheetseries.owasp.org/cheatsheets/OS_Command_Injection_Defense_Cheat_Sheet.html), [SSTI Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Template_Injection_Prevention_Cheat_Sheet.html), [OWASP ASVS 5.0.0](https://asvs.owasp.org/) and the [stage references](references.md).

## Lesson

### 1. Motivation and problem

A customer changes a search term to `tom' OR '1'='1`, a filename to `notes.txt; whoami`, a display name to `<img onerror=...>`. Each field was "validated" somewhere. Each request still changed the meaning of something it should only have supplied data for.

### 2. Mental model

An interpreter — SQL, a shell, a template engine, a directory, a log format — has a structure written by the application and values supplied by the caller. Injection is what happens when the caller supplies structure. Every control in this stage keeps those two channels apart at a specific hop.

### 3. Technical explanation

At the boundary: strict schemas, allowlists, normalization and size limits. In the query: parameters for values, fixed maps for identifiers. In a process: a fixed executable with argument slots, never a shell string. At output: encoding chosen for HTML text, attributes and URLs. Interpreters like LDAP and XPath need their own escaping or variable binding; XML needs external resolution disabled. Logs need structure, escaping and redaction. Validation complements all of these; it replaces none of them.

### 4. Practical backend example

Secure modules: [inputHandling.ts](examples/secure/src/inputHandling.ts), [schemas.ts](examples/secure/src/schemas.ts), [sqlQuery.ts](examples/secure/src/sqlQuery.ts), [nosqlQuery.ts](examples/secure/src/nosqlQuery.ts), [safeProcess.ts](examples/secure/src/safeProcess.ts), [templates.ts](examples/secure/src/templates.ts), [structured.ts](examples/secure/src/structured.ts), [safeLogging.ts](examples/secure/src/safeLogging.ts). Vulnerable comparisons are in `examples/vulnerable/src/`.

### 5. Vulnerable versus secure implementation

See the comparison table above and the eight topic notes. Every difference is backed by a test that fails on the insecure version.

### 6. Testing and verification

49 tests pass across 15 files. The worked solution adds 6 tests. They prove lab behaviour, not real-provider behaviour.

### 7. Trade-offs and real-world context

Parameterized queries are the standard for SQL; identifier allowlists add code but keep structure controlled. Strict schemas catch more, but every new field needs a rule. Central output-encoding helpers reduce context mistakes. Avoiding a shell entirely removes a whole class of bugs. Maintaining an allowlist costs less than an incident, but it needs review when the API changes.

### 8. Common mistakes

Trusting client-side checks; using a denylist; rebuilding a regex from input; re-encoding or decoding twice; treating an internal queue message as trusted; using default XML parser settings; logging secrets "just for debugging".

### 9. Exercises and challenges

See [exercises/README.md](exercises/README.md) and the [worked solutions](../../solutions/learning-path/README.md).

### 10. Knowledge check

1. Why does a parameter not make a dynamic column name safe?
2. Why does the same value need different encoding in HTML text and in a URL?
3. What is the difference between validation and authorization here?
4. Why must XML parser hardening fail closed when a setting is unsupported?
5. What do the tests prove, and what do they not prove?

### 11. Cleanup

No servers or files are created. The fake runner starts no process and reads no file. Remove experiment scripts and local `.env` files; never commit real tokens, filenames or endpoints.

### 12. Completion

Implemented and tested. Record learner completion in [progress.md](../../docs/progress/progress.md).

## Navigation

- [Learning path](../README.md)
- [Previous stage: Stage 06](../06-authorization/README.md)
- [Next stage: Stage 08](../08-browser-security/README.md)
- [Topic notes index](topics/README.md)
- [Diagram index](diagrams/README.md)
- [Curriculum Stage 07](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-07--input-validation-data-handling-and-injection)
- [Stage specification template](../../docs/templates/stage-spec-template.md)
- [Progress](../../docs/progress/progress.md)
