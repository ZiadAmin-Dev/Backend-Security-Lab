# Stage 20 — Final Security Case Studies and Capstone

**Status:** Planned — no lessons or capstone implementation yet.

## 1. Stage Overview

This stage is not primarily about new vulnerability names. It applies the complete security engineering process to a realistic backend system. It matters because the learner must combine design, implementation, testing, and communication. The stage relates to the seven case studies and the Secure Multi-Tenant SaaS Backend capstone. After completing it, the learner can produce an evidence-based review of a system's posture, assumptions, limitations, and remaining risk.

## 2. Prerequisites

- All stages 00–19 should be complete before the capstone.
- Selected case studies may be revisited earlier as relevant knowledge grows.
- [Case study template](../../docs/templates/case-study-template.md) and [vulnerability report template](../../docs/templates/vulnerability-report-template.md).

## 3. Learning Objectives

- Define system scope, assumptions, assets, and sensitive data.
- Produce trust-boundary and data-flow diagrams and a threat model.
- Derive security requirements and acceptance criteria from threats.
- Design and implement authentication, tenant-aware authorization, input/data/workflow controls, and secure integrations.
- Add structured logging, monitoring hooks, rate limits, and quotas.
- Test controls and verify remediations with the same evidence.
- Document findings, trade-offs, residual risks, and limitations.
- Present a final security review that distinguishes verified claims from assumptions.

## 4. Topics and Subtopics

**Process.** Understand the system and business requirements; identify assets; draw trust boundaries and data flows; create a threat model; define security requirements; design authentication and authorization; implement secure handling of input, data, and workflows; add logging and monitoring; test controls; record findings and trade-offs; verify remediations; produce a final review.

**Capstone components.** Authentication and account management, tenants, roles and permissions, tenant-owned resources, PostgreSQL persistence, secure file storage, background jobs, mocked external services, webhooks, audit logging, rate limiting, quotas, monitoring hooks, and CI security checks.

**Evidence.** Every security claim needs an artifact: a test, a review note, a configuration check, or a diagram. A happy path working is not success.

## 5. Practical Backend Context

Use a multi-tenant SaaS backend built from independent modules rather than one monolith that forces unrelated vulnerabilities together. Include at least one asynchronous job and one mocked external integration. Use fake data only and keep every vulnerable variant local.

## 6. Practical Labs and Implementation Plan

- **Capstone phase 1 — Definition:** scope, assets, classification, assumptions, and diagrams.
- **Capstone phase 2 — Design:** threat model, security requirements, acceptance criteria, and control placement.
- **Capstone phase 3 — Build:** implement the agreed components with vulnerable and secure variants where a comparison teaches the concept.
- **Capstone phase 4 — Verify:** automated tests, authorization tests, negative tests, configuration review, dependency review, and a scoped security assessment.
- **Capstone phase 5 — Report:** findings, remediations, retest evidence, limitations, and residual risk.
- **Case studies:** use the seven planned directories for narrower systems such as authentication service, multi-tenant API, file service, URL preview, payment API, booking system, and admin API.

## 7. Testing and Verification

Verify that each security requirement has evidence. Retest findings after fixes. Review diagrams against the implemented system. Confirm that no real credentials, personal data, or production endpoints appear anywhere. State what remains unverified rather than implying complete security.

## 8. Common Mistakes and Misconceptions

- Treating a working demo as a secure system.
- Skipping threat model or updating it after implementation drift.
- Claiming compliance without requirement evidence.
- Building one giant application that hides boundaries.
- Ignoring residual risk and assumptions.
- Publishing findings without redaction.

## 9. References

- [Case study template](../../docs/templates/case-study-template.md) — structure for integrated systems.
- [Vulnerability report template](../../docs/templates/vulnerability-report-template.md) — finding format.
- [Curriculum Section 17](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#17-capstone-project) — capstone deliverables.
- [OWASP ASVS 5.0.0](https://asvs.owasp.org/) — verification baseline.

## Navigation

- [Learning path](../README.md)
- [Curriculum Stage 20](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-20--final-security-case-studies-and-capstone)
- [Progress](../../docs/progress/progress.md)
- [Stage specification template](../../docs/templates/stage-spec-template.md)
