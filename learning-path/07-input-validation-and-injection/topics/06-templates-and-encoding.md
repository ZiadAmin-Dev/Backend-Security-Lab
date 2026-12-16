# 06 — Templates and output encoding

## 1. The Problem

A greeting feature builds its template from a request value: `` `<p>Hello ${name}</p>` ``, later handed to an engine. The caller sends `{{7*7}}`. If the engine parses that string as template code, it evaluates an expression — and a richer payload can reach application objects. Separately, a name containing `<img onerror=...>` becomes markup in the rendered page.

Both bugs come from forgetting that a template is code and that an output position has a context.

## 2. The Concept

**Server-side template injection (SSTI)** happens when untrusted input becomes template source, or when a fixed template evaluates input as code. Prevent it by:

- keeping templates with your source and reviewing them like code;
- passing untrusted values only as named data, never as source;
- mapping the caller's choice to a fixed template name;
- keeping the render context minimal — no secrets, clients or side-effecting objects;
- preferring a less powerful engine, and using a sandbox if users must author templates.

**Output encoding** is a separate control. A value printed into HTML text needs HTML entity encoding. The same value in an attribute also needs control characters handled. In a URL path it needs percent-encoding. Sanitizing once at input cannot cover all three, because the context is only known at output. Auto-escaping helps with XSS but does not prevent SSTI: it escapes printed values, not code the engine already parsed.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureTemplate.ts`](../examples/vulnerable/src/insecureTemplate.ts):

```ts
const source = `<p>Hello ${name}</p>`; // input became template source
```

Why it fails: the engine cannot tell which characters were ours. The same file copies a header value verbatim, so CRLF in the value creates a second header.

## 4. Secure Solution

[`examples/secure/src/templates.ts`](../examples/secure/src/templates.ts):

```ts
const TEMPLATES = {
  greeting: (name: string) => `<p>Hello ${escapeHtmlText(name)}</p>`,
  link: (id: string, label: string) =>
    `<a href="/orders/${urlSegment(id)}" title="${escapeHtmlAttribute(label)}">${escapeHtmlText(label)}</a>`,
} as const;
```

- Template source lives in the module. `render` maps the caller's choice to one of two functions and rejects everything else.
- Input arrives only as typed named data. `{{7*7}}` is printed literally, never evaluated.
- `escapeHtmlText` handles the five HTML text characters; `escapeHtmlAttribute` also escapes control characters; `urlSegment` percent-encodes a path segment. Same value, three contexts.
- The render functions receive only what they need. No global context or service objects are exposed.

## 5. Verification

[`examples/secure/tests/templates.test.ts`](../examples/secure/tests/templates.test.ts) proves a hostile name renders as text, that a URL and an attribute are encoded differently, that template syntax stays literal, and that wrong data shapes are refused. The vulnerable tests show markup and template syntax passing through.

**Key takeaways:** templates are code — keep them in code; pass input as data; encode per output context; never mark untrusted values as safe. Browser-side XSS defenses are Stage 08.

Diagram: [06 — Templates](../diagrams/06-templates.md). Sources: [OWASP SSTI Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Template_Injection_Prevention_Cheat_Sheet.html), [CWE-1336](https://cwe.mitre.org/data/definitions/1336.html).
