# MFA enrollment and verification

Covers `mfa.ts`. This is a simplified, HMAC-based illustration, not production TOTP.

```mermaid
flowchart LR
    Enroll[enroll email] --> Secret[Random secret]
    Secret --> Code[Code for current time window]
    Code --> Check{Matches and not replayed?}
    Check -->|yes| Pass[Accept]
    Check -->|no| Fail[Reject]
```

How to read it:

- The code depends on both the secret and the time window, so it is not a static password.
- The previous and next windows are accepted to tolerate clock drift; the last successful step is remembered to stop immediate replay.
- A real system should use RFC 6238 TOTP and a protected secret store.
