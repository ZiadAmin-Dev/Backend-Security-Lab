# Vulnerable input handling examples

> **Warning: Intentionally Vulnerable Training Code**
>
> These modules contain deliberate weaknesses. Run them only in the local lab. Do not deploy them, use real credentials, or connect them to real systems.

The examples are split by topic, not packed into one file:

- `insecureValidation.ts` — type assertions, a blocklist, no size limit, a caller-chosen regex
- `insecureSqlQuery.ts` — a concatenated search term and a caller-chosen sort column
- `insecureNoSqlQuery.ts` — a raw body spread into a document filter
- `insecureProcess.ts` — shell interpolation of a filename (the runner only records the string)
- `insecureTemplate.ts` — input as template source, raw HTML, verbatim header values
- `insecureStructured.ts` — LDAP and XPath concatenation, XXE-friendly XML config
- `insecureLogging.ts` — newline injection and a plaintext token in a log line

Each test documents one failure. The matching secure modules are in `examples/secure/src/`. No test runs a catastrophic regex, starts a process or reads a real file.

Run from `learning-path/07-input-validation-and-injection/`:

```sh
npm install
npm test
```
