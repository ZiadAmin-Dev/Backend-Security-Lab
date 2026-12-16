# 08 — Backups, replicas, exports and logs

## 1. The Problem

A nightly backup is written as plaintext to a shared filesystem and has never been restored. A read replica uses the production credential and plain replication traffic. Query logs contain request parameters with emails and tokens. An export endpoint lets any admin dump the whole customer table. Each is a copy of the data with weaker controls than the original.

## 2. The Concept

A data lifecycle follows the data wherever it goes:

- **Backups** — encrypt them, restrict access, store them separately and **test a restore**. An untested backup is a hope. Remember that `row_security` must be handled explicitly so a backup is not silently filtered.
- **Replicas** — read-only, TLS, separate credentials. A writable replica or a shared credential is another primary in a different rack or region.
- **Exports** — a bulk read is a data flow. Require an explicit approval record and a reviewing role; log the event without the payload.
- **Query logs** — log statement shape and safe parameters, never secrets or full personal values. Redact by parameter name before writing. Stage 16 goes deeper into security logging.
- **Retention and deletion** — a dated policy, applied and verified, including in backups.
- **Auditability** — record who did what to which object, with bounded structured fields, so an incident is explainable without leaking more data.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureLifecycle.ts`](../examples/vulnerable/src/insecureLifecycle.ts) accepts an untested plain backup, a writable plaintext replica, logs every parameter and allows any export.

## 4. Secure Solution

[`examples/secure/src/dataLifecycle.ts`](../examples/secure/src/dataLifecycle.ts):

- `backupIsTrustworthy` requires encryption, restricted access and a tested restore.
- `replicaIsSafe` requires read-only, TLS and separate credentials.
- `redactQueryLog` masks secret-named parameters before serialization.
- `exportAllowed` requires the reporting role **and** an approval.
- `auditEvent` writes bounded structured text without payloads.

## 5. Verification

[`examples/secure/tests/dataLifecycle.test.ts`](../examples/secure/tests/dataLifecycle.test.ts) proves each config gate, log redaction, export approval and audit shape. The vulnerable tests show the weak copies.

**Key takeaways:** every copy inherits classification and needs its own control; test restores; redact logs; gate exports. Stage 16 covers detection and incident response.

Diagram: [08 — Lifecycle](../diagrams/08-lifecycle.md). Sources: [OWASP Database Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Database_Security_Cheat_Sheet.html), [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html).
