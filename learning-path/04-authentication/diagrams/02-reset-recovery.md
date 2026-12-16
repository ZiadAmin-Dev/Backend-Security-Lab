# Reset and account recovery

Covers the reset flow in `accounts.ts` and the recovery codes in `recovery.ts`. Both are temporary credentials, so they follow the same rules.

```mermaid
flowchart LR
    Ask[Reset or recovery request] --> Generic[Same response for every email]
    Ask --> Token[Random token or code]
    Token --> Store[Store hash, expiry, used flag]
    Store --> Use[Use once]
    Use --> Burn[Mark used and clear failures]
```

How to read it:

- The `Generic` response matters: a different answer for unknown emails enables enumeration.
- We store hashes, not tokens, so a leaked store does not hand over live credentials.
- `Burn` is the single-use rule. A reusable reset token is a spare password that never expires.
