# Solutions — Stage 14

These are reference answers for [Stage 14 exercises](../../../learning-path/14-reliability-and-availability/exercises/README.md). Each one includes complete corrected code, tests that prove the fix, a verification result, and limitations. Read them only after attempting the exercise.

Run the whole suite from this folder:

```bash
npm install
npm test
npm run typecheck
```

| Exercise | Solution | What the tests prove |
|---|---|---|
| 1 — Problem details | [01-problem-details/](01-problem-details/) | Fixed 500 body, no stack/SQL/credential, internal redaction, safe 4xx detail |
| 2 — Deadlines and concurrency | [02-deadlines-and-concurrency/](02-deadlines-and-concurrency/) | Deadline rejects and clears its timer; concurrency cap; slot released on throw |
| 3 — Safe input | [03-safe-input/](03-safe-input/) | Linear tag check, byte cap, depth and item-count limits |
| 4 — Guarded retries | [04-guarded-retries/](04-guarded-retries/) | Circuit opens and stops dependency calls; delays capped; transient recovery |
| 5 — Fail-open/closed | [design-exercise.md](design-exercise.md) | Classifications with justifications and a reusable rule of thumb |

## Verification result

Verified on 16 December 2026: `npm test` → 4 test files, 16 tests passed; `npm run typecheck` → clean. Toolchain: Vitest 5.1.2, TypeScript 5.9 strict mode with `noUncheckedIndexedAccess`, Node.js v24.15.0.

## Limitations across all solutions

- State is in memory and clocks/jitter are injected. Tests prove control logic in one process, not fleet-wide behavior or statistical spread under real load.
- The timeout helper stops waiting; it does not cancel the underlying operation. Real cancellation requires `AbortSignal` support in the client.
- Structure limits are simple depth/count checks, not a full schema validator.
- Timing assertions are demonstrations on one machine, not complexity proofs or benchmarks.
- No reverse proxy, database, or failing provider is involved; production configuration and integration tests remain necessary.
