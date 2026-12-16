# 01 — XSS and output contexts

## 1. The Problem

A comment field stores `<img src=x onerror=alert(1)>`. The backend escapes `<` once, so the text is safe in a `<div>`. The same value is later placed inside a quoted HTML attribute and in an inline script — and the single escaping rule no longer fits either context. One "sanitize at input" step quietly fails in two places.

XSS happens when untrusted data becomes executable in the browser. The protection depends on *where* the data lands, not on a generic blacklist.

## 2. The Concept

The browser uses different parsers for HTML text, HTML attributes, URLs, JavaScript and CSS. Each has its own syntax and its own way of being broken out of:

- **Reflected XSS** — the payload arrives in the request and is echoed in the response.
- **Stored XSS** — the payload was saved and is rendered later to other users.
- **DOM-based XSS** — client-side JavaScript takes untrusted data from the URL or storage and passes it to an unsafe sink. No server response needs to contain the payload.

Prefer **safe sinks**: `textContent` creates a text node; `innerHTML` parses markup. Use encoding at the output, for the exact context. For user-authored HTML, encoding would break the intended formatting, so use a maintained sanitizer such as DOMPurify — and do not modify its output afterwards.

Some locations are **dangerous contexts** where encoding does not reliably help: inside `<script>`, HTML comments, `<style>`, tag names and event handlers. Refuse the design instead of trying harder with escapes. Framework auto-escaping helps but has escape hatches (`dangerouslySetInnerHTML`, `bypassSecurityTrustAs*`, `unsafeHTML`).

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureXss.ts`](../examples/vulnerable/src/insecureXss.ts):

```ts
return `<span>${value}</span>`;          // markup, not text
return dirty.replace(/<script>/gi, ''); // one banned tag
```

Why it fails: the value is inserted into markup, and a blocklist knows only one trick. `<img onerror>`, `<svg onload>` and `javascript:` URLs all pass.

## 4. Secure Solution

[`examples/secure/src/xssContexts.ts`](../examples/secure/src/xssContexts.ts):

```ts
export function encodeFor(context: XssContext, value: string): string {
  switch (context) {
    case 'htmlText': return encodeHtmlText(value);
    case 'htmlAttribute': return encodeHtmlAttribute(value);
    case 'url': return encodeUrlComponent(value);
    case 'jsString': return encodeJsString(value);
    case 'cssValue': return encodeCssValue(value);
  }
}
```

- HTML text encoding handles the five characters that end that context. Attribute encoding also handles control characters.
- URL components use percent encoding; JavaScript strings use a documented encoder; CSS values are allowlisted instead of escaped.
- `populateSink` keeps `textContent` raw as data and sends `innerHTML` values through a sanitizer.
- `sanitizeHtml` is a teaching model: a real app must use a maintained, patched sanitizer.

## 5. Verification

[`examples/secure/tests/xssContexts.test.ts`](../examples/secure/tests/xssContexts.test.ts) checks each context with the same payload, confirms dangerous contexts are named, and proves the safe-sink and sanitizer decisions. The vulnerable tests show the markup and the blocklist failing.

**Key takeaways:** encode at output for the exact context; prefer text sinks; use a maintained sanitizer for rich HTML; never rely on a blacklist or on CSP alone. Stage 07 covered the related injection rule that data and instructions must not share a channel.

Diagram: [01 — XSS contexts](../diagrams/01-xss.md). Sources: [OWASP XSS Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html), [OWASP DOM-based XSS Prevention](https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet.html).
