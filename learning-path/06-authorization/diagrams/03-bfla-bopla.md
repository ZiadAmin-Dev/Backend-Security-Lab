# Function checks and field checks

Covers `functionAuthz.ts` and `fieldAuthz.ts`. Two small diagrams, one question each: what does each check stop?

```mermaid
flowchart LR
    Req[Method + path] --> Map{ Named action? }
    Map -->|no| Deny1[Forbidden]
    Map -->|yes| Role{ Role permits? }
    Role -->|no| Deny1
    Role -->|yes| Run[Run the function]
```

Function-level: an unmapped verb or guessed admin path never becomes an operation.

```mermaid
flowchart LR
    Body[Client fields] --> Allow{ On write allowlist? }
    Allow -->|no| Drop[Ignore the field]
    Allow -->|yes| Store[Update known property]
    Store --> Read{ On viewer read allowlist? }
    Read -->|no| Hide[Omit from response]
    Read -->|yes| Show[Return the field]
```

Property-level: the write allowlist and the read allowlist are separate decisions. Passing the object check grants neither.
