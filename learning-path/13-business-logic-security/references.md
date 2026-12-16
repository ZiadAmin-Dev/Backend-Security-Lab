# References — Stage 13

Sources consulted on 16 December 2026. Pages were fetched directly from the official sites; the `web-search` skill CLI was not installed in this environment, so the built-in page reader was used instead. Claims in the stage docs are tied to these sources below.

## Primary guidance

- [OWASP Cheat Sheet Series — Business Logic Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Business_Logic_Security_Cheat_Sheet.html). Live page. Supports: re-derive security-relevant values server-side (prices, permissions, identity); explicit state machines; reject replays of completed steps; expire partial states; identify critical sections; database transactions, row locks, and conditional updates; idempotency keys scoped to caller and parameters; per-feature limits and audit trails; observability and adversarial testing.
- [OWASP API Security Top 10:2023 — API6:2023 Unrestricted Access to Sensitive Business Flows](https://owasp.org/API-Security/editions/2023/en/0xa6-unrestricted-access-to-sensitive-business-flows/). 2023 edition. Supports: business flows harmed by excessive automated use (scalping, reservation hogging, referral abuse); two-layer mitigation (business identification plus engineering controls such as device fingerprinting, human detection, and non-human pattern detection). The overview URL in the stage README (`/0x11-t10/`) is the full Top 10 list; the API6-specific page is the link above.
- [OWASP Cheat Sheet Series — Transaction Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Transaction_Authorization_Cheat_Sheet.html). Live page. Supports: server-side enforcement and server-generated verification data; control of allowed state transitions (§2.5); final control gate before execution (§2.8); unique credentials per operation and single-use acceptance (§1.5, §2.10); time-limited credentials (§2.9).

## Database and concurrency

- [PostgreSQL 19 — 13.3 Explicit Locking](https://www.postgresql.org/docs/current/explicit-locking.html). Current docs; PostgreSQL 19 was released 19 November 2026. Supports: `SELECT ... FOR UPDATE` row locks block other writers and lockers until the transaction ends; row-level locks are released at transaction end; an ungranted lock request waits indefinitely; explicit locking can cause deadlocks, mitigated by consistent lock ordering and retry.

## Idempotency

- [AWS Builders' Library — Making retries safe with idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/). Cited by the OWASP Business Logic Cheat Sheet. Supports caller-scoped identifiers, atomic processing, and parameter-mismatch checks.
- [Stripe API — Idempotent requests](https://docs.stripe.com/api/idempotent_requests). Cited by the OWASP Business Logic Cheat Sheet. Supports provider-side key rules: changed parameters are rejected and a key can be treated as new after the stored record expires. Treat provider retention as implementation-specific behavior, not a universal rule.

## Vulnerability classifications

- [CWE-840: Business Logic Errors](https://cwe.mitre.org/data/definitions/840.html)
- [CWE-841: Improper Enforcement of Behavioral Workflow](https://cwe.mitre.org/data/definitions/841.html)
- [CWE-367: Time-of-check Time-of-use Race Condition](https://cwe.mitre.org/data/definitions/367.html)

## Toolchain used for validation

- Node.js v24.15.0, npm 11.12.1.
- TypeScript 5.9.3 with `strict` and `noUncheckedIndexedAccess`.
- Vitest 5.1.2. Vitest 3.x was rejected because `npm audit` reported critical advisories in `tinypool` and a moderate advisory in `@vitest/mocker`; the 5.x line installs with zero reported vulnerabilities.

## Scope note

The OWASP sources are guidance for developers, not scanner signatures. A clean automated scan is not evidence that business invariants hold. Where a source describes provider-specific behavior (Stripe, AWS), the stage text labels it as implementation-specific rather than presenting it as a universal security rule.
