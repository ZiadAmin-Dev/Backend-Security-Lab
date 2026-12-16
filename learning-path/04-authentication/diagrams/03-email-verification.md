# Email verification

Covers `verification.ts`: proving that a registrant controls the claimed mailbox.

```mermaid
sequenceDiagram
    participant Client
    participant Service
    Client->>Service: request(email)
    Service-->>Client: random token
    Client->>Service: confirm(email, token)
    Service->>Service: compare hash, check expiry, check used
    Service-->>Client: true or false
```

How to read it:

- The token is random, not derived from the email. Otherwise anyone could verify somebody else.
- The service checks a hash plus an expiry, then marks the record used.
- The lab returns the token directly; a real system would email it to the verified address.
