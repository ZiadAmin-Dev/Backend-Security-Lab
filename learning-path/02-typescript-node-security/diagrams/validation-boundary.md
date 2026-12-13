# Validation boundary diagram

The trust boundary is where untrusted data becomes a typed value. Only the validated result may be used by application code.

```mermaid
flowchart LR
    Client[Client or parsed JSON] -->|unknown bytes/values| Boundary[Runtime schema]
    Boundary -->|valid: new typed value| App[Application logic]
    Boundary -->|invalid: throw| Reject[Reject with no side effects]
    Boundary -.->|never| Proto[Object.prototype and privileged fields]
```

How to read it:

- The arrow from the client is labelled `unknown` on purpose.
- A schema produces a new value; it does not merely relabel the old one.
- Validation happens before merging, dispatch, or any privileged decision.
- Special keys such as `__proto__` must not reach application state.

A TypeScript interface sits inside the application box. It cannot guard the boundary.
