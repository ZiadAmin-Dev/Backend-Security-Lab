# Stage 04 — Authentication and Identity Security

**Status:** Planned — no lessons are implemented yet.

## 1. Stage Overview

This stage teaches how a backend establishes and verifies identity. It matters because every later security decision depends on knowing who is calling. The stage relates to login endpoints, registration and recovery flows, credential stores, rate limits, and identity services. After completing it, the learner can build a basic authentication lifecycle and explain the risks of credentials, storage, recovery, and repeated login attempts.

## 2. Prerequisites

- [Stage 00](../00-security-orientation/README.md) for vocabulary and lab safety.
- [Stage 01](../01-web-and-network-foundations/README.md) for HTTP and cookies.
- [Stage 02](../02-typescript-node-security/README.md) for runtime validation.
- [Stage 03](../03-threat-modeling/README.md) for identifying account-takeover threats.
- Basic hashing concepts are introduced here; no prior security course is assumed.

## 3. Learning Objectives

- Explain the difference between identification, authentication, and authorization.
- Compare password hashing with encryption and justify Argon2id, bcrypt, or PBKDF2 parameters.
- Implement registration, login, logout, email verification, and password reset in TypeScript.
- Explain why plain-text or fast general-purpose hashes are unsafe for passwords.
- Design reset tokens with single use, expiry, and secure delivery.
- Identify username enumeration, brute force, credential stuffing, password spraying, and MFA fatigue.
- Apply rate limits and monitor authentication events without logging secrets.
- Verify that weak and strong implementations behave differently under tests.

## 4. Topics and Subtopics

**Authentication fundamentals.** Identity is the claimed user; authentication is evidence of that identity; authorization decides what the identity may do. Factors are something you know, have, or are. Multi-factor authentication reduces reliance on a single credential but needs safe enrollment and recovery.

**Password security.** Plain-text storage is a direct compromise. Hashing is one-way; encryption is reversible. Salting prevents identical passwords from producing identical hashes; peppering adds a server-side secret. Password hashing functions are deliberately slow and tunable. Work factors must be chosen and documented.

**Authentication vulnerabilities.** Weak storage, brute force, credential stuffing, password spraying, username enumeration, weak recovery, weak reset tokens, account takeover, authentication bypass, MFA fatigue, and weak verification flows. Each has a root cause, an enabling condition, and a mitigation with limits.

**Secure implementation.** Registration, login, logout, verification, reset, recovery, MFA enrollment and verification, rate limiting, suspicious-login detection, and a secure credential lifecycle. Uniform error messages avoid enumeration. Recovery must not bypass the controls applied to login.

## 5. Practical Backend Context

Use a local Express or Fastify service with a disposable database. Examples: account registration and login, password reset with one-time tokens, MFA enrollment, brute-force protection, and security event logging. Keep fake users and dummy credentials. Do not connect to real email providers or identity services.

## 6. Practical Labs and Implementation Plan

- **Lab 1 — Password storage:** a deliberately weak hash versus Argon2id/bcrypt with salts and work factors. Verify that the weak version is fast and vulnerable to offline guessing in the lab, and that the secure version uses a hardened function.
- **Lab 2 — Registration and login:** validate input, store credentials safely, and produce uniform responses for unknown users and wrong passwords.
- **Lab 3 — Reset and recovery:** single-use, expiring tokens; no secret in URLs or logs; verification that replay fails.
- **Lab 4 — Abuse limits:** per-account and per-IP rate limits, credential stuffing simulation with dummy data, and MFA enrollment/recovery decisions.
- **Design exercise:** threat-model account takeover and map each threat to a security requirement.

## 7. Testing and Verification

Unit-test hashing, salt uniqueness, token expiry, and single use. Integration-test registration, login, logout, reset replay, and uniform error responses. Negative tests cover wrong passwords, unknown users, expired tokens, and excessive attempts. Verify that logs contain no passwords, tokens, or secrets. A passing suite does not prove resistance to every account-takeover technique.

## 8. Common Mistakes and Misconceptions

- Treating a hash as encryption or reusing a general-purpose hash for passwords.
- Revealing whether an account exists through login or reset responses.
- Sending reset tokens in URLs that leak through referrers or logs.
- Allowing recovery to bypass MFA.
- Assuming rate limiting alone stops distributed credential stuffing.
- Logging credentials for debugging.

## 9. References

- [OWASP ASVS 5.0.0](https://asvs.owasp.org/) — testable authentication requirements.
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) — lifecycle guidance.
- [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) — hashing and work factors.
- [NIST SSDF 1.1](https://csrc.nist.gov/pubs/sp/800/218/final) — secure development process.

## Navigation

- [Learning path](../README.md)
- [Curriculum Stage 04](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-04--authentication-and-identity-security)
- [Progress](../../docs/progress/progress.md)
- [Stage specification template](../../docs/templates/stage-spec-template.md)
