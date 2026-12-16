# XSS output contexts

Covers `xssContexts.ts`.

```mermaid
flowchart LR
    Value[Untrusted value] --> Context{Output context}
    Context -->|HTML text| Entities[HTML entity encoding]
    Context -->|Attribute| Attr[Entities plus controls]
    Context -->|URL| Percent[Percent encoding]
    Context -->|JS string| Escape[Documented JS encoder]
    Context -->|CSS| Allow[Strict allowlist]
    Context -->|Script or event handler| Stop[Dangerous: refuse the design]
```

Read it as: the context is only known at output. A single input filter cannot make one value safe in all six places.
