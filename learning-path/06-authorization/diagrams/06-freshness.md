# Keeping a decision fresh

Covers `freshness.ts`.

```mermaid
flowchart LR
    Cache[Cached decision + epoch] --> Check{Epoch current?}
    Check -->|yes| Use[Reuse decision]
    Check -->|no| Source[Ask authoritative source]
    Revoke[Permission revoked] --> Bump[Epoch bumps]
    Bump --> Check
    Use --> Gate[Re-check before mutation]
    Gate --> Act[Apply change]
```

Read it as: revocation invalidates by changing the generation, not by hoping every cache entry is deleted. The last re-check closes the gap between decision and action.
