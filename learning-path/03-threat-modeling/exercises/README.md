# Exercises — Stage 03

All work is local and uses fake data. No external targets are involved.

## Beginner — Recognize the issue

**Task:** In `../examples/vulnerable/src/designReview.ts`, list the fields that prove no security analysis happened.

**Expected behavior:** You can name the empty threat, requirement, and boundary lists and the `unknown` residual risk.

**Acceptance criteria:**

- [ ] You identify all four gaps.
- [ ] You explain why "security later" is not a plan.

**Hint 1:** Look at every property returned by `reviewSaasDesign()`.
**Hint 2:** What would a reviewer need in order to write a test?

## Intermediate — Fix and verify

**Task:** Add two threats to a copy of the insecure review: one for cross-tenant order access and one for a compromised admin credential. For each, write a security requirement and a Given/When/Then acceptance criterion, plus a residual risk.

**Expected behavior:** Each threat has an entry point, asset, impact, mitigation, and residual risk; each requirement is testable.

**Acceptance criteria:**

- [ ] Both required cases are present with STRIDE categories.
- [ ] Every acceptance criterion contains Given, when, and then.
- [ ] `npm test` and `npm run typecheck` pass.

**Hint 1:** Compare with `../examples/secure/src/threatModel.ts` only after trying your own version.
**Hint 2:** A criterion should be specific enough to copy into a test name.

## Challenge — Threat-model a link-based file service

**Task:** Produce a small threat model for this design and turn it into requirements with acceptance criteria.

> A file-sharing service lets users create share links. Anyone with a link can read the file, including people outside the company. Administrators can delete any file. There is no record of who deleted a file.

**Expected behavior:** At least four STRIDE threats, explicit trust boundaries, testable requirements, and residual risks.

**Acceptance criteria:**

- [ ] Each threat names an entry point and an asset.
- [ ] The model covers spoofing, information disclosure, repudiation, and elevation of privilege.
- [ ] Each requirement has at least one Given/When/Then criterion.
- [ ] Residual risk is recorded for each threat.

**Hint 1:** A share link is a capability; think about how it can leak.
**Hint 2:** An administrator with no audit trail is a repudiation problem.

## Solutions

Complete worked answers with corrected code and tests are in [`solutions/learning-path/03-threat-modeling/README.md`](../../../solutions/learning-path/03-threat-modeling/README.md).
