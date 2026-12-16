# Secure input handling examples

Eight focused modules map to the Stage 07 roadmap topics:

| Module | Topics |
|---|---|
| `inputHandling.ts` | Untrusted input, allowlist vs blocklist, normalization, size limits, regex complexity |
| `schemas.ts` | Strict runtime schemas, DTOs, unexpected fields, nested objects and arrays |
| `sqlQuery.ts` | Parameterized queries, prepared statements, dynamic identifier allowlisting |
| `nosqlQuery.ts` | Operator-object injection, dotted keys, depth-bounded traversal |
| `safeProcess.ts` | Safe process APIs, argument separation, no shell, no real spawn |
| `templates.ts` | SSTI prevention, fixed template source, context-aware output encoding |
| `structured.ts` | LDAP, XPath, XXE and header injection defenses |
| `safeLogging.ts` | Log injection, CR/LF escaping, secret redaction, field bounds |

Comments are written conversationally to explain *why* each decision matters. Zod 4.6.7 handles runtime schemas; the other controls are hand-written so you can see each decision. All tenants, tokens and filenames are fake. No process, database, parser or network service is contacted.

Run from `learning-path/07-input-validation-and-injection/`:

```sh
npm install
npm test
npm run typecheck
```

## Limits

These are small functions and configuration models, not a running HTTP server or real interpreter. A real deployment needs a maintained XML library, database least privilege, and output encoding chosen per context and tested there.
