# Stage 04 — Authentication and Identity Security

**Status:** Published — tests run; learner completion not recorded.
**Goal:** Understand how a backend establishes and verifies a user's identity.
**Prerequisites:** [Stage 00](../00-security-orientation/README.md), [Stage 01](../01-web-and-network-foundations/README.md), [Stage 02](../02-typescript-node-security/README.md), [Stage 03](../03-threat-modeling/README.md).
**Estimated time:** 90–120 minutes.

## 1. Stage Overview

This stage teaches how a backend establishes and verifies identity. It matters because every later security decision depends on knowing who is calling. It relates to login endpoints, credential stores, recovery flows, rate limits, and identity services. The learner can build a basic authentication lifecycle and explain credential, storage, recovery, and abuse risks.

## 2. Prerequisites

Stages 00–03 provide vocabulary, HTTP and cookies, runtime validation, and threat modeling. Basic hashing concepts are introduced here; no prior security course is assumed.

## 3. Learning Objectives

- Explain identification, authentication, and authorization and keep them separate.
- Compare password hashing with encryption and justify adaptive hash parameters.
- Implement registration, login, and a single-use password reset in TypeScript.
- Explain why plain-text and fast general-purpose hashes are unsafe.
- Identify enumeration, brute force, credential stuffing, spraying, and MFA fatigue.
- Apply per-account attempt limits and generic responses.
- Verify weak and strong implementations behave differently under tests.

## 4. Topics and Subtopics

Authentication fundamentals cover identity, credentials, factors, MFA, and session versus token authentication. Password security covers plain-text storage, salting, peppering, Argon2id/bcrypt/PBKDF2, work factors, and password policy. Authentication vulnerabilities cover weak storage, brute force, stuffing, spraying, enumeration, weak recovery, weak reset tokens, takeover, bypass, and MFA fatigue. Secure implementation covers registration, login, logout, verification, reset, recovery, MFA, rate limiting, and suspicious-login detection. Each topic explains mechanism, failure mode, attacker impact, mitigation, and limits.

## 5. Practical Backend Context

The code is split so each curriculum topic has a home instead of cramming the whole stage into one file:

| File | Roadmap topic it exercises |
|---|---|
| `examples/secure/src/accounts.ts` | Authentication fundamentals, password security, registration, login, password reset, rate limiting |
| `examples/secure/src/session.ts` | Logout and server-side invalidation |
| `examples/secure/src/verification.ts` | Email verification |
| `examples/secure/src/recovery.ts` | Account recovery |
| `examples/secure/src/mfa.ts` | MFA enrollment and verification |
| `examples/secure/src/monitoring.ts` | Suspicious login detection and security events |
| `examples/vulnerable/src/accounts.ts` | Plain-text storage, enumeration, client-chosen role, predictable reset |

All examples are in-memory, use fake users and dummy tokens, and contact no external service. Comments are written conversationally to explain *why* each line matters.

## 6. Practical Labs and Implementation Plan

- Lab 1 — password storage: plain text versus bcrypt with a documented cost factor (`accounts.ts`).
- Lab 2 — registration and login: validated input, server-assigned role, generic errors, attempt limits (`accounts.ts`).
- Lab 3 — reset and recovery: random single-use hashed tokens with expiry (`accounts.ts`, `verification.ts`, `recovery.ts`).
- Lab 4 — session and MFA: logout invalidation and time-bound second factors (`session.ts`, `mfa.ts`).
- Lab 5 — detection: security events with redaction and suspicious-login signals (`monitoring.ts`).
- Design exercise: threat-model account takeover and map threats to requirements.
- Do not implement these as one giant application; keep the files focused and link them here.

## 7. Testing and Verification

Run `npm test` and `npm run typecheck`. Negative tests cover missing and short passwords, wrong credentials, unknown users, attempt limits, reset replay, and client-supplied roles. State what the tests prove and that they do not prove resistance to every account-takeover technique.

## 8. Common Mistakes and Misconceptions

Treating a hash as encryption; reusing a fast hash for passwords; revealing account existence; putting reset tokens in URLs; allowing recovery to bypass MFA; assuming rate limits stop distributed stuffing; logging credentials.

## 9. References

[OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html), [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html), [ASVS 5.0.0](https://asvs.owasp.org/), and the [stage references](references.md).

## Lesson

### 1. Motivation and problem

A developer stores passwords as plain strings so "login is easy to debug". A database leak exposes every credential, and because people reuse passwords, the damage spreads to other systems. The same handler tells a caller "user not found" or "wrong password", letting an attacker enumerate accounts. Authentication is where a small shortcut becomes a large incident.

### 2. Mental model

Authentication answers "who are you?"; authorization answers "what may you do?". Credentials are something you know, have, or are. MFA combines factors. A password hash is a deliberately slow one-way function with a random salt; encryption is reversible and is the wrong tool for passwords. A reset token is a temporary credential, so it needs the same care as a password.

### 3. Technical explanation

Plain-text storage fails immediately on a read leak. A fast general-purpose hash such as SHA-256 allows attackers to test huge numbers of guesses offline. Adaptive functions (Argon2id, bcrypt, PBKDF2) let practitioners raise the cost as hardware improves. Salting prevents precomputed tables from applying to many accounts at once.

Uniform responses prevent enumeration. Comparing hashes with a library function avoids timing and string-comparison mistakes. Rate limits slow online guessing; they do not fix weak storage. Recovery is an alternate authentication path and must not be weaker than login.

### 4. Practical backend example

- Vulnerable: [examples/vulnerable/src/accounts.ts](examples/vulnerable/src/accounts.ts)
- Core secure lifecycle: [examples/secure/src/accounts.ts](examples/secure/src/accounts.ts)
- Focused modules: [session.ts](examples/secure/src/session.ts), [verification.ts](examples/secure/src/verification.ts), [recovery.ts](examples/secure/src/recovery.ts), [mfa.ts](examples/secure/src/mfa.ts), and [monitoring.ts](examples/secure/src/monitoring.ts)

All are pure in-memory modules with fake data. One combined diagram would be massive, so the flows are split into an [authentication diagram index](diagrams/auth-lifecycle.md) and six focused diagrams: [registration/login](diagrams/01-registration-login.md), [reset/recovery](diagrams/02-reset-recovery.md), [email verification](diagrams/03-email-verification.md), [session logout](diagrams/04-session-logout.md), [MFA](diagrams/05-mfa.md), and [monitoring](diagrams/06-monitoring.md).

### 5. Vulnerable versus secure implementation

> **Warning: Intentionally Vulnerable Training Code**
>
> Run the vulnerable example only in the isolated local lab.

```ts
// Vulnerable
const input = body as CreateUserInput;
users.set(input.email, {
  email: input.email,
  password: input.password, // plain text
  role: input.role,         // client-chosen
});
```

**What is wrong:** the body is trusted, the password is stored directly, the role comes from the caller, and login distinguishes unknown users from wrong passwords.

**How it is demonstrated safely:** tests show the stored value equals the input password, `role: 'admin'` is accepted, and error messages differ. No server is started.

```ts
// Secure
const passwordHash = await bcrypt.hash(password, rounds);
users.set(email, { email, passwordHash, role: 'user' });
```

**Why it works:** the hash is slow and salted; the original password is not retained; the role is assigned on the server; login uses `bcrypt.compare` with a dummy hash for unknown users and returns the same error for every failure.

**Limitations:** bcrypt does not protect a weak chosen password, rate limits are in-memory, and no MFA or persistent storage exists. Production systems need session management (Stage 05) and authorization (Stage 06).

### 6. Testing and verification

From `learning-path/04-authentication/`:

```sh
npm install
npm test
npm run typecheck
```

Vulnerable tests document five flaws. Secure tests prove hashed storage, server-assigned role, valid login, uniform errors, attempt limits, non-enumerating reset requests, and single-use reset. A passing suite does not prove the service is secure.

### 7. Trade-offs and real-world context

Higher bcrypt cost improves resistance to offline guessing but slows login. Argon2id is generally preferred when available; bcrypt is widely supported. Uniform error messages hurt attacker enumeration but can make support harder; log internal diagnostics without exposing them. Rate limits add state and need distributed handling at scale (Stage 19).

### 8. Common mistakes

Using MD5/SHA for passwords; logging passwords "temporarily"; sending reset tokens in URLs; treating MFA as a checkbox without recovery design; locking accounts forever after failures; assuming a UUID reset token is unguessable.

### 9. Exercises and challenges

See [exercises/README.md](exercises/README.md). Complete reference answers with working code and tests are in [`solutions/`](../../solutions/learning-path/README.md).

### 10. Knowledge check

1. Why is a fast hash unsafe for passwords even with a salt?
2. Why must login return the same error for unknown users and wrong passwords?
3. What does a per-account attempt limit not protect against?
4. Why is recovery part of the authentication boundary?
5. What do the secure tests prove, and what do they not prove?

### 11. Cleanup

No servers or files are created. Remove experiment scripts, delete local `.env` files, and confirm no fake credential was written to logs.

### 12. Completion

This lesson is implemented and its tests were run. Record learner completion in [progress.md](../../docs/progress/progress.md).

## Navigation

- [Learning path](../README.md)
- [Previous stage: Stage 03](../03-threat-modeling/README.md)
- [Curriculum Stage 04](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-04--authentication-and-identity-security)
- [Stage specification template](../../docs/templates/stage-spec-template.md)
- [Progress](../../docs/progress/progress.md)
