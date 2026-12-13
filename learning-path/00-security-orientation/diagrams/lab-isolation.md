# Lab isolation diagram

This diagram shows the boundary Stage 00 establishes. The learner stays on the local machine; vulnerable examples listen only on loopback; everything outside the lab is out of scope.

```mermaid
flowchart LR
    Learner[Learner on local machine] -->|curl or browser| Loopback[127.0.0.1 only]
    Loopback --> Lab[Local lab example]
    Lab --> Fake[Fake data and dummy credentials]
    Lab --> Mock[Mocked local services]
    Internet[Internet / production / real accounts] -.->|out of scope| Lab
    Firewall[OS firewall and disposable environment] -.->|additional boundary| Loopback
```

How to read it:

- Solid arrows show allowed local interactions.
- Dashed arrows show boundaries that must not be crossed without explicit authorization.
- A training lab is a place to demonstrate a weakness, not a place to connect to real systems.

For later stages, the same shape applies: keep vulnerable code local, use fake data, and add a separate control for each new boundary.
