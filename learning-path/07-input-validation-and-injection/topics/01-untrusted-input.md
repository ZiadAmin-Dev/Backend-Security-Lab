# 01 — Untrusted input and validation

## 1. The Problem

A search field sends `order-123<script>alert(1)</script>`. A developer bans the string `<script>`, so the request passes. Next week the same field sends `<img onerror=...>` and the ban does nothing. The developer "validated input" and still got owned, because the check answered a different question than the one that mattered.

Validation is the first hop, not the last one. It decides whether a value belongs in your system at all — it does not make that value safe to paste into SQL, HTML or a shell.

## 2. The Concept

**Untrusted input** is any value that crossed a boundary you do not control: request bodies, query strings, headers, files, environment variables, queue messages, even stored records from another service. Internal transport is not proof of correctness.

- **Validation** checks syntax (type, format, length) and semantics (does the value make sense here?). `42` is a valid number and still an invalid page count.
- **Normalization** makes equivalent text compare equally. Unicode has more than one byte sequence for the same visible string, so pick one form and apply it before validation and comparison.
- **Sanitization** changes the value. It is easy to get wrong and it does not replace parameterization or output encoding.
- **Output encoding** happens at the destination, in the format of that destination. HTML text, an attribute and a URL are three different contexts.
- **Allowlist** defines what you accept. **Blocklist** tries to list what you refuse — and misses every variant nobody thought of.

Size limits belong *before* parsing. A schema check after a parser has already chewed through a huge body is too late. Regexes must be bounded too: never compile a pattern supplied by the caller, and never write nested quantifiers like `(a+)+`.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureValidation.ts`](../examples/vulnerable/src/insecureValidation.ts):

```ts
return body as SearchInput;                    // a type assertion checks nothing
return !value.toLowerCase().includes('<script'); // one banned phrase
return new RegExp(pattern);                    // caller picks the regex
```

Why it fails: the assertion is erased at runtime, the blocklist knows a single trick, and a caller-chosen pattern with catastrophic backtracking can hang the process. None of these establish anything about the value's meaning or safety downstream.

## 4. Secure Solution

[`examples/secure/src/inputHandling.ts`](../examples/secure/src/inputHandling.ts):

```ts
export function requireAllowlist(value: string, allowed: readonly string[], field: string): string {
  if (!allowed.includes(value)) throw new Error(`${field} is not allowed`);
  return value;
}
```

- `normalizeText` applies NFC once so two spellings of the same name compare equally.
- `requireLength` and `requireByteSize` bound work before it reaches a parser.
- `matchesPattern` uses only fixed patterns written in code, and anchors them so a tail cannot sneak through.
- `isSafePatternSource` is a review aid: it rejects quantified groups inside quantifiers. We never build a regex from input anyway.

## 5. Verification

[`examples/secure/tests/inputHandling.test.ts`](../examples/secure/tests/inputHandling.test.ts) proves normalization, exact allowlist membership, length and byte caps, whole-value matching and rejection of a catastrophic pattern. [`examples/vulnerable/tests/insecureValidation.test.ts`](../examples/vulnerable/tests/insecureValidation.test.ts) shows the four mistakes succeeding. We never *run* the bad pattern in tests — accepting it is already the bug.

**Key takeaways:** validate at the boundary; allowlist; normalize before comparing; bound size before parsing; never accept a regex from the caller; remember that validation is not the downstream control.

Diagram: [01 — Input handling](../diagrams/01-input.md). Sources: [OWASP Input Validation Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html), [CWE-20](https://cwe.mitre.org/data/definitions/20.html).
