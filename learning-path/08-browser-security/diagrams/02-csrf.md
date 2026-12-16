# Proof of intent

Covers `csrf.ts`.

```mermaid
flowchart LR
    Form[State-changing request] --> Cookie[Browser attaches cookie automatically]
    Cookie --> Gate{Token bound to session?}
    Gate -->|no| Deny[Forbidden]
    Gate -->|yes| Site{Fetch Metadata and Origin}
    Site -->|cross-site or missing| Deny
    Site -->|same-origin and exact| Allow[Run the action]
```

Read it as: the cookie says who, not what they intended. One signal is never enough; tokens, Fetch Metadata and origin checks must agree.
