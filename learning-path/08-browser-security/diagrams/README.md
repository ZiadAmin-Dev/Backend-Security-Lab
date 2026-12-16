# Stage 08 diagram index

One diagram for eight browser topics would be a wall of boxes. Following [ADR-0009](../../../docs/design-decisions/ADR-0009-split-large-diagrams.md), each question gets its own small diagram.

```mermaid
flowchart LR
    A[Browser decisions] --> B[Server decisions]
    B --> C[Shared boundaries]
```

How to read: this only shows the shape. Open the focused diagram you need. The stage's tests model browser decisions — they do not run a real browser.

| Diagram | Question it answers | Module |
|---|---|---|
| [01 — XSS contexts](01-xss.md) | Which parser receives this value? | `xssContexts.ts` |
| [02 — CSRF](02-csrf.md) | What proves the user meant this request? | `csrf.ts` |
| [03 — CORS](03-cors.md) | Who decides whether a response is readable? | `cors.ts` |
| [04 — CSP](04-csp.md) | Why does an injected script need the nonce? | `csp.ts` |
| [05 — Headers](05-headers.md) | Which browser behaviours do headers influence? | `securityHeaders.ts` |
| [06 — Clickjacking](06-clickjacking.md) | What stops a page being framed? | `framing.ts` |
| [07 — Redirects](07-redirects.md) | Where does this link really go? | `redirects.ts` |
| [08 — Storage](08-storage.md) | Who can read the token, and for how long? | `browserStorage.ts` |
