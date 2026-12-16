# Solutions — Stage 07

Complete worked answers for the [Stage 07 exercises](../../../learning-path/07-input-validation-and-injection/exercises/README.md).

## Beginner — Recognize the issue

In `insecureSqlQuery.ts`, the term is glued into SQL text:

```ts
const sql = `SELECT id, total FROM orders WHERE description LIKE '%${term}%'`;
```

`tom' OR '1'='1` closes the string literal and adds a condition. The characters are identical; only their *role* changed, because data and syntax shared one channel. Parameter binding sends the same characters as a value, where they cannot end the string.

## Intermediate — Fix and verify

Full implementation: [`examples/secure/src/sqlQuery.ts`](../../../learning-path/07-input-validation-and-injection/examples/secure/src/sqlQuery.ts)
Full tests: [`examples/secure/tests/sqlQuery.test.ts`](../../../learning-path/07-input-validation-and-injection/examples/secure/tests/sqlQuery.test.ts)

Core of the fix:

```ts
return {
  text: 'SELECT id FROM orders WHERE id = $1',
  values: [orderId],
};
```

The tests prove the hostile term never appears in query text, that sort direction and column come from a fixed mapping, and that an id is bound even after it passed validation. They do not prove anything against a real database driver or a different SQL dialect.

## Challenge — Repair the report job

### Findings

| # | Finding | Root cause | Fix |
|---:|---|---|---|
| 1 | Search term rewrites SQL | Concatenated value | Bind it as a parameter |
| 2 | Sort column from the caller | Structural value taken from input | Map to fixed application-owned columns |
| 3 | Shell command from a filename | Interpolated into a command string | Fixed executable plus argument slots |
| 4 | Name becomes markup | Template source built from input; no output encoding | Fixed template, HTML text encoding |
| 5 | CRLF in a header | Raw value copied into a header | Reject CR/LF/NUL; allowlist header name |
| 6 | Token and newline in logs | Raw line with secrets | Structured JSON, redaction, escaped newlines |
| 7 | Unknown fields accepted | No runtime schema at the boundary | Strict Zod schema, reject on failure |

Finding 1 and 3 matter most: they turn ordinary request fields into executed instructions. Finding 4 and 5 matter next because they move the attack into other users' browsers.

### Complete corrected implementation

File: [`src/secureReportJob.ts`](src/secureReportJob.ts)

The job parses once with a strict schema, then every downstream consumer receives only the parsed value:

```ts
const requestSchema = z.strictObject({
  term: z.string().min(1).max(100),
  sort: z.enum(['created', 'amount']).default('created'),
  direction: z.enum(['ASC', 'DESC']).default('ASC'),
  filename: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/),
  displayName: z.string().min(1).max(80),
});
```

`buildQuery` uses `COLUMNS[request.sort]` for structure and `$1`/`$2` for data. `planCount` returns a `{ file, args }` object for a fake runner — there is no shell string. `renderReport` keeps the source fixed and encodes the name as HTML text. `setRequestHeader` rejects CR/LF/NUL. `writeAuditLog` writes JSON with the token replaced and newlines escaped.

### Tests that verify the fix

File: [`tests/secureReportJob.test.ts`](tests/secureReportJob.test.ts)

```ts
it('binds search values and maps sort structure from fixed choices', () => {
  const request = parseRequest({ ...good, term: "x' OR '1'='1" });
  const query = buildQuery(request, 'tenant-a');
  expect(query.text).not.toContain("OR '1'='1");
  expect(query.values).toContain("%x' OR '1'='1%");
  expect(query.text).toContain('ORDER BY amount_cents DESC');
});
```

The other tests cover invented fields, wrong types, shell metacharacters, encoded output, header CRLF, secret redaction and single-line logs.

### Verification actually performed

This solution has its own pinned toolchain, like the Stage 02 solution:

```sh
cd solutions/learning-path/07-input-validation-and-injection
npm install
npm test
```

Result: **1 test file passed, 6 tests passed** with Vitest 3.2.7. The stage suite was run separately: **15 files, 49 tests passed**, and `tsc --noEmit` produced no errors.

### Limitations and residual risk

No real database, shell, HTML renderer, XML parser or network call is involved. The process "runner" records a plan instead of starting a process, and the XML pieces in the stage are configuration models. Validation here reduces malformed input; it does not establish authorization (Stage 06) or make a value safe in every output context. A real deployment needs database least privilege, a maintained XML library, and encoding chosen per context with tests for each.

## Safety note

All tenants, tokens, filenames and commands are fake. Never point these examples at a real database, host or service.
