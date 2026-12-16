# Authentication diagrams — index

One diagram for the whole authentication stage would be a wall of boxes. We split it instead. Each file below answers one question and maps to one of the secure code modules in `examples/secure/src/`.

```mermaid
flowchart LR
    A[Register and login] --> B[Temporary credentials]
    B --> C[Session, MFA, monitoring]
```

How to read this index: it only shows the shape of the lifecycle. Open the focused diagram you need for the details — nobody should have to decode everything at once.

| Diagram | Question it answers | Code module |
|---|---|---|
| [01 — Registration and login](01-registration-login.md) | How do we store credentials and handle failed attempts? | `accounts.ts` |
| [02 — Reset and recovery](02-reset-recovery.md) | How do temporary credentials stay safe? | `accounts.ts`, `recovery.ts` |
| [03 — Email verification](03-email-verification.md) | How do we prove mailbox control? | `verification.ts` |
| [04 — Session logout](04-session-logout.md) | Why must logout invalidate a server-side token? | `session.ts` |
| [05 — MFA](05-mfa.md) | How does a time-bound second factor work? | `mfa.ts` |
| [06 — Monitoring](06-monitoring.md) | What do we record without leaking secrets? | `monitoring.ts` |

When you add a new secure module, add its diagram here and link it from the stage README.
