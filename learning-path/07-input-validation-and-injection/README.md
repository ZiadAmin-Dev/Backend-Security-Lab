# Stage 07 — Input Validation, Data Handling, and Injection

**Status:** Planned — no lessons are implemented yet.

## 1. Stage Overview

This stage teaches how to process untrusted input so attackers cannot change the meaning of commands, queries, templates, or data operations. It matters because most backend vulnerabilities start at a trust boundary. The stage relates to request bodies, query strings, database queries, process execution, logs, and templates. After completing it, the learner can choose validation or encoding strategies and keep data separate from instructions.

## 2. Prerequisites

- [Stage 02](../02-typescript-node-security/README.md) — TypeScript types are not runtime validation.
- [Stage 01](../01-web-and-network-foundations/README.md) — HTTP request structure.
- [Stage 03](../03-threat-modeling/README.md) — identifying entry points.

## 3. Learning Objectives

- Distinguish validation, sanitization, normalization, and context-aware output encoding.
- Apply strict runtime schemas at untrusted boundaries and reject unexpected fields.
- Explain the root cause of SQL, NoSQL, command, LDAP, XPath, XXE, SSTI, header, and log injection.
- Use parameterized queries and explain why dynamic SQL identifiers still need allowlists.
- Use safe process APIs instead of shell interpolation.
- Prevent log injection and avoid logging sensitive input.
- Apply size and complexity limits to untrusted input.
- Write regression tests proving that input remains data rather than executable instructions.

## 4. Topics and Subtopics

**Input handling.** Untrusted input includes bodies, query strings, headers, files, environment variables, and third-party messages. Allowlists are preferred over blocklists. Normalization happens before validation. Strict object schemas prevent unexpected fields. Validation at a boundary produces a trusted value; encoding is applied at the output context.

**Injection classes.** SQL injection changes query structure through concatenation. NoSQL injection abuses operator objects. Command injection reaches a shell. LDAP, XPath, XXE, and SSTI abuse interpreters. Header and log injection manipulate structured output. Each class has a root cause: data and instructions share a channel.

**Prevention.** Parameterized statements and prepared queries separate SQL from values. Identifiers such as column names cannot be ordinary parameters and need allowlisting. Safe process APIs avoid a shell. Template engines need context-aware handling. XML parsers must disable external entities. Logs must escape newlines and omit secrets.

## 5. Practical Backend Context

Use a local HTTP API with search, filtering, sorting, and a file-based report job. Use PostgreSQL and a mocked external API. Demonstrate one injection class in depth and compare vulnerable and safe implementations rather than collecting payloads.

## 6. Practical Labs and Implementation Plan

- **Lab 1 — Validation boundary:** unsafe `as` cast versus a strict runtime schema with missing, malformed, unexpected, and maliciously shaped values.
- **Lab 2 — SQL injection:** concatenated query versus parameterized query, then safe allowlisted sorting identifiers.
- **Lab 3 — Command and template injection:** shell interpolation versus safe process arguments; unsafe template string versus context-aware rendering.
- **Lab 4 — Log injection and limits:** newline escaping, secret redaction, request size limits, and regex complexity.
- **Design exercise:** map every entry point to its validation or encoding strategy.

## 7. Testing and Verification

Regression tests must show the vulnerable behavior failing safely after the fix. Include negative tests for types, extra fields, malformed encodings, identifiers, shell metacharacters, and oversized input. Verify that database accounts have least privilege. Explain which tests prove data-versus-instruction separation and which only check formatting.

## 8. Common Mistakes and Misconceptions

- Assuming an ORM prevents all injection.
- Believing parameter values make dynamic identifiers safe.
- Sanitizing once at input and reusing the value in a different output context.
- Building shell commands from concatenated user input.
- Logging raw request bodies containing secrets.
- Treating blocklists as complete protection.

## 9. References

- [OWASP Injection Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Injection_Prevention_Cheat_Sheet.html) — injection strategy.
- [OWASP SQL Injection Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html) — parameters and identifiers.
- [Node.js Security Best Practices](https://nodejs.org/en/learn/getting-started/security-best-practices) — process and runtime risks.
- [OWASP ASVS 5.0.0](https://asvs.owasp.org/) — verification requirements.

## Navigation

- [Learning path](../README.md)
- [Curriculum Stage 07](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-07--input-validation-data-handling-and-injection)
- [Progress](../../docs/progress/progress.md)
- [Stage specification template](../../docs/templates/stage-spec-template.md)
