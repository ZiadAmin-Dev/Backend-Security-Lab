# Address policy

Covers `addressPolicy.ts`.

```mermaid
flowchart LR
    Host[Validated hostname] --> Resolve[Resolve once: A and AAAA]
    Resolve --> Normalize[Unmap IPv6 and NAT64]
    Normalize --> Classify{Every answer public?}
    Classify -->|no| Refuse[403]
    Classify -->|yes| Pin[Pin exact address]
    Pin --> Connect{Connected address equals pin?}
    Connect -->|no| Refuse
    Connect -->|yes| Send[Send with original Host and SNI]
```

Read it as: a second lookup or a mapped IPv6 form defeats a check that only looked at the first answer.
