# Exercises — Stage 07

All exercises are local, use fake values, and contact no database, process or external service.

## Beginner — Recognize the issue

**Task:** In `../examples/vulnerable/src/insecureSqlQuery.ts`, find why `tom' OR '1'='1` changes the query. Then explain why the caller-supplied `column` is a *different* problem that parameter values would not fix.

**Expected behavior:** You can name concatenation as the root cause and distinguish values from structure.

**Acceptance criteria:**

- [ ] You identify the string literal that the input closes.
- [ ] You explain why a parameter marker cannot substitute a column name.

## Intermediate — Fix and verify

**Task:** Write a strict runtime schema for a search request: a required term with a maximum length, a sort choice from a fixed set, an optional page number in a range, and no extra fields. Reject missing, malformed and invented fields with one generic error. Add tests.

**Expected behavior:** A valid request produces a typed value; a request with `role: admin` is refused.

**Acceptance criteria:**

- [ ] Tests cover missing, wrong-type, oversized and unexpected fields.
- [ ] No parse error detail leaks to the caller.
- [ ] `npm test` and `npm run typecheck` pass.

**Hint 1:** Compare with `../examples/secure/src/schemas.ts` only after trying your own version.
**Hint 2:** A schema that lists a field still needs to say that it is required and that unknown fields are refused.

## Challenge — Repair the report job

**Task:** A report endpoint takes `{ term, sort, direction, filename, displayName }`. It concatenates the term into SQL, appends the sort column from the request, builds `/lab/bin/count-lines ${filename}` as a shell string, pastes the name into HTML template source, copies the filename into a response header, and logs the name with a bearer token. Identify the findings, rank them, then write a corrected handler with tests. It must:

- bind SQL values and map sort structure from fixed application-owned choices;
- pass a fixed executable and separate argument slots to a fake runner;
- render a fixed template with output encoding chosen per context;
- reject CR/LF/NUL in headers and redact secrets in structured logs;
- validate the whole request with a strict schema and reject unknown fields.

**Acceptance criteria:**

- [ ] A hostile term appears only in the values array, never in query text.
- [ ] A filename with `;` or `--help` is refused; the runner receives a plan object.
- [ ] `<img onerror=...>` renders as text, not markup.
- [ ] CRLF header values are refused and the token never appears in the log.
- [ ] Tests cover every bullet and `npm test` passes.

**Hint 1:** There is no single sanitizer that covers SQL, HTML, headers and logs. Each destination has its own rules.
**Hint 2:** The process "runner" records a plan instead of starting a process — that is a lab safety choice, not a weakness in the fix.

## Solutions

Complete worked answers with code and tests are in [`solutions/learning-path/07-input-validation-and-injection/README.md`](../../../solutions/learning-path/07-input-validation-and-injection/README.md).
