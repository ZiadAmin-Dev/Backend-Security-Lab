# Remote fetching and XXE

Covers `remoteFetch.ts`.

```mermaid
flowchart LR
    Content[Untrusted document] --> Extract[Collect URLs and entities]
    Extract --> Scheme{https only?}
    Scheme -->|no| Refuse[Drop reference]
    Scheme -->|yes| Address[Resolve, classify and pin]
    Address -->|private| Refuse
    Address -->|public| Tls[Verify cert for original hostname]
    Parser[XML parser] --> Entities{External entities and DTD off?}
    Entities -->|no| Refuse
    Entities -->|yes| Safe[Parse]
```

Read it as: references inside content are outbound requests, and XXE is a parser setting, not a payload filter.
