# Lab 1 — Error exposure

**Property:** clients receive a generic, fixed problem document with a correlation ID; detailed diagnostics stay internal.

| Version | What to look at |
|---|---|
| `vulnerable/src/errors.ts` | The caught error object becomes the response body, including `stack`, SQL, and a dummy API key. |
| `secure/src/errors.ts` | A `translate` function maps domain errors to 4xx and everything else to a fixed 500; detail goes to `internal`. |

Run from the stage root: `npm test examples/error-exposure`.

The vulnerable test shows the leaked string; the secure tests fail if the fixed message is replaced with exception text or if the correlation ID disappears.

**Reset:** no persistent state; nothing to clean up.

**Limits:** this is a pure mapping function. It does not prove that your framework's error hook, a background job, or a reverse proxy error page uses the same mapping. Inventory every entry point. Also note that internal logs can still leak secrets if an error message embeds one — redact at the logging boundary too.
