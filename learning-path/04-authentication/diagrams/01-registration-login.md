# Registration and login

This diagram covers `examples/secure/src/accounts.ts` only: hashing at registration, uniform login failures, and the attempt limit.

```mermaid
flowchart TD
    Body[Untrusted request body] --> Validate{Shape and policy OK?}
    Validate -->|no| Reject[Generic error]
    Validate -->|yes| Hash[bcrypt.hash with cost]
    Hash --> Store[(User store: email + hash + role user)]
    Login[Login request] --> Compare[bcrypt.compare against hash or dummy hash]
    Compare --> Limit{Attempts below 5?}
    Limit -->|no| Reject
    Limit -->|yes| Outcome[Generic success or Invalid credentials]
```

How to read it:

- The role is assigned in the store box. There is no arrow from the request body to a privileged role.
- The dummy hash keeps unknown-user comparisons from looking different in timing.
- Both failure paths end in the same generic message, so the response is not an account-existence oracle.
