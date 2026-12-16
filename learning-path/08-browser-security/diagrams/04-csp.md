# Nonce as a second chance

Covers `csp.ts`.

```mermaid
flowchart LR
    Response[Response with fresh nonce] --> Header[CSP: script-src nonce]
    Response --> Tag[Server-written script tag with nonce]
    Injected[Injected script] --> Check{Has the nonce?}
    Tag --> Check
    Check -->|no| Blocked[Browser refuses to run]
    Check -->|yes| Runs[Runs]
```

Read it as: the attacker can add a tag but cannot guess this response's nonce. CSP helps after an encoding mistake, not instead of it.
