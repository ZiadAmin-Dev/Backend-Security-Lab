# 07 — LDAP, XPath, XML and headers

## 1. The Problem

Four small features, four interpreters:

- A directory lookup builds `(uid=${username})`, and `alice)(uid=*)` matches everyone.
- A catalogue lookup builds `@id='${id}'`, and `' or '1'='1` selects every book.
- An XML import lets a `DOCTYPE` point at a local file, and the parser resolves it.
- A redirect copies a query value into a response header, and `\r\nX-Admin: 1` becomes a header of the attacker's choosing.

Same root cause every time: data and instructions share a channel.

## 2. The Concept

- **LDAP** search filters have their own syntax defined by RFC 4515. Values need filter escaping (`\`, `*`, `(`, `)` and NUL become `\XX`), and distinguished names need different rules (RFC 4514). Prefer a framework that encodes for you. An authenticated bind does not fix a concatenated filter.
- **XPath** expressions should be written by the application with values passed through variable binding (`$id`). Compiling a string afterwards does not separate data from syntax. When the caller chooses a mode, map it to a complete fixed expression and reject unknown choices.
- **XXE** happens when an XML parser resolves external entities from untrusted input. Disable DTDs where possible; otherwise disable external entity and external DTD resolution, keep XInclude off, and treat an unsupported security setting as a configuration failure.
- **Header injection** happens when CR, LF or NUL reaches a header value. Reject it after the last decode, once; set headers through the framework API; allowlist header names.

Each of these also needs its own authorization check. A safe query is not an entitled query.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureStructured.ts`](../examples/vulnerable/src/insecureStructured.ts):

```ts
return `(&(uid=${username})(objectClass=person))`;
return `/catalog/book[@id='${id}']`;
export const UNSAFE_XML_CONFIG = { rejectDoctype: false, resolveExternalEntities: true, xInclude: true };
```

Why it fails: the caller's text closes a clause, closes a predicate and opens external resources. The XML parser config is the vulnerability — no exploit payload required.

## 4. Secure Solution

[`examples/secure/src/structured.ts`](../examples/secure/src/structured.ts):

```ts
return value.replace(/[\\*()\u0000]/g, (character) =>
  `\\${character.charCodeAt(0).toString(16).padStart(2, '0').toUpperCase()}`,
);
```

- `escapeLdapFilterValue` applies RFC 4515 hex escaping. `buildLdapFilter` allowlists the username first, so escaping is defence in depth rather than the only wall.
- `buildXPathQuery` holds two fixed expressions and returns the external id as a bound variable. The expression never contains caller text.
- `SECURE_XML_CONFIG` rejects DOCTYPE and refuses external entities and XInclude. `parseTitle` throws if a caller tries to relax those settings and uses a bounded mock extraction.
- `setHeader` allowlists the header name and rejects CR, LF and NUL with a length cap.

## 5. Verification

[`examples/secure/tests/structured.test.ts`](../examples/secure/tests/structured.test.ts) checks LDAP hex escaping, refusal of wildcard usernames, fixed XPath expressions with bound values, DOCTYPE and config rejection, and CRLF header refusal. The vulnerable tests show the altered filters, the resolved external entity and the injected header value.

**Key takeaways:** escape for the exact interpreter and context; bind values to fixed expressions; disable external XML resolution and fail on partial hardening; reject CRLF in headers. The XML code here models the decision — use a maintained parser in production, and revisit XML and network boundaries in Stage 12.

Diagram: [07 — Other interpreters](../diagrams/07-structured.md). Sources: [LDAP Injection Prevention](https://cheatsheetseries.owasp.org/cheatsheets/LDAP_Injection_Prevention_Cheat_Sheet.html), [XPath Injection Prevention](https://cheatsheetseries.owasp.org/cheatsheets/XPath_Injection_Prevention_Cheat_Sheet.html), [OWASP XXE Prevention](https://cheatsheetseries.owasp.org/cheatsheets/XML_External_Entity_Prevention_Cheat_Sheet.html), [Input Validation](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html).
