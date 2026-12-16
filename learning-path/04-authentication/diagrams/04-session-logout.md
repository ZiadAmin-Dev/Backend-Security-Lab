# Session logout

Covers `session.ts`. This is intentionally tiny: Stage 05 goes deep on sessions.

```mermaid
flowchart LR
    Issue[issue user id] --> Active[Active token]
    Active --> Resolve[resolve returns user]
    Active --> Logout[logout flips revoked]
    Logout --> Dead[resolve returns null]
```

How to read it:

- Logout is a server-side state change, not just "the browser forgot a cookie".
- A revoked token behaves exactly like an unknown token — no special hint for an attacker holding a stale copy.
