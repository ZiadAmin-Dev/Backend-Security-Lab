# Stage 16 — Security Logging, Monitoring, and Incident Response

**Status:** Planned — no lessons are implemented yet.

## 1. Stage Overview

This stage teaches how to make security-relevant events observable without leaking secrets or personal data. It matters because undetected compromise and unusable logs both extend an incident. The stage relates to login events, denied access, admin actions, structured logs, alerting, and incident workflow. After completing it, the learner can design useful audit events, redact sensitive data, and describe a basic response process.

## 2. Prerequisites

- [Stage 04](../04-authentication/README.md) — authentication events.
- [Stage 06](../06-authorization/README.md) — authorization failures.
- [Stage 14](../14-reliability-and-availability/README.md) — correlation IDs and error boundaries.

## 3. Learning Objectives

- Define which events are security-relevant: authentication, authorization failures, admin actions, and configuration changes.
- Write structured events with actor, action, target, outcome, time, and correlation ID.
- Redact passwords, tokens, cookies, API keys, and personal data from logs and traces.
- Prevent log injection through newline and control-character handling.
- Explain log integrity, retention, access control, and time synchronization.
- Define detection signals for brute force, abnormal API use, and rate-limit breaches.
- Explain alert fatigue, false positives, and false negatives.
- Follow an incident lifecycle: triage, containment, credential rotation, recovery, evidence, and review.

## 4. Topics and Subtopics

**Security logging.** Structured events are easier to query than prose. Correlation IDs connect events across services. Integrity and access control matter because logs are evidence. Retention balances investigation needs against privacy. Time synchronization is required for ordering.

**Redaction and injection.** Secrets can leak through error messages, request bodies, headers, and stack traces. Redaction should be explicit and tested. Untrusted text containing newlines can forge log entries; escape or encode it.

**Monitoring and detection.** Metrics and alerts should reflect meaningful signals, not raw volume. Brute force, abnormal API usage, rate-limit monitoring, and anomaly concepts need baselines. Alert fatigue and false negatives are design problems.

**Incident response.** Reporting, triage, credential rotation, revocation, containment, recovery, evidence preservation, post-incident review, root cause, patch management, and lessons learned.

## 5. Practical Backend Context

Use a local service with login, authorization, and admin endpoints, plus a mock log sink and metrics endpoint. Generate synthetic events only. Do not log real personal data or connect to external monitoring services.

## 6. Practical Labs and Implementation Plan

- **Lab 1 — Structured events:** login success/failure, denied access, and role change with correlation IDs.
- **Lab 2 — Redaction:** prove that passwords, tokens, and dummy secrets never appear in logs or traces.
- **Lab 3 — Log injection:** newline payloads cannot create forged entries.
- **Lab 4 — Detection and response:** alert rules for brute force and abnormal API use, then a tabletop incident with rotation and review.
- **Design exercise:** define retention and access rules for the log store.

## 7. Testing and Verification

Test that every required event is emitted, sensitive values are absent, injected newlines are neutralized, and correlation IDs propagate. Review alerts with synthetic traffic to estimate false positives. State that tests prove emission and redaction, not that an incident will be detected in production.

## 8. Common Mistakes and Misconceptions

- Logging request bodies wholesale.
- Using unstructured messages that cannot be queried.
- Assuming log volume equals detection quality.
- Ignoring clock skew across services.
- Keeping logs forever without access control.
- Deleting logs during containment instead of preserving evidence.

## 9. References

- [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) — event design and redaction.
- [NIST SSDF 1.1](https://csrc.nist.gov/pubs/sp/800/218/final) — vulnerability response practices.
- [OWASP ASVS 5.0.0](https://asvs.owasp.org/) — logging and alerting requirements.

## Navigation

- [Learning path](../README.md)
- [Curriculum Stage 16](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-16--security-logging-monitoring-and-incident-response)
- [Progress](../../docs/progress/progress.md)
- [Stage specification template](../../docs/templates/stage-spec-template.md)
