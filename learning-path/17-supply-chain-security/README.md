# Stage 17 — Software Supply Chain and Dependency Security

**Status:** Planned — no lessons are implemented yet.

## 1. Stage Overview

This stage teaches how third-party packages, build systems, source control, and pipelines introduce risk. It matters because a backend depends on code it did not write. The stage relates to npm dependencies, lockfiles, package scripts, CI, secret scanning, SBOM, and artifact integrity. After completing it, the learner can identify common supply-chain risks and apply basic controls.

## 2. Prerequisites

- [Stage 00](../00-security-orientation/README.md) — lab safety.
- [Stage 02](../02-typescript-node-security/README.md) — runtime and dependency risks.
- Basic npm usage and Git concepts.

## 3. Learning Objectives

- Explain direct versus transitive dependencies and why lockfiles matter.
- Recognize typosquatting, dependency confusion, malicious packages, and compromised maintainers.
- Review package lifecycle scripts before installation.
- Run and interpret SCA tools such as `npm audit` and OSV-Scanner without treating clean results as proof.
- Explain CVE, CWE, CVSS, advisories, SBOM, provenance, and reproducibility.
- Harden CI: least privilege, untrusted pull requests, secret exposure, build/deploy separation, and protected environments.
- Verify secret scanning and dependency review behavior in a local CI simulation.

## 4. Topics and Subtopics

**Dependency security.** Version pinning, lockfiles, immutable installs, package scripts, typosquatting, dependency confusion, malicious and compromised packages, vulnerability advisories, and SCA. Transitive dependencies need attention because pinning direct versions alone is insufficient.

**Software integrity.** SBOM, package provenance, build and artifact integrity, signing concepts, reproducible builds, repository protection, branch protection, and secret scanning. Explain what each artifact proves and what it does not.

**CI/CD security.** Least privilege for tokens, untrusted pull request workflows, script injection from context values, secret masking limits, build/deploy separation, protected environments, dependency review, and automated checks. GitHub Actions guidance warns against checking out untrusted code in privileged triggers and recommends pinning actions to full commit SHAs or using lockfiles.

## 5. Practical Backend Context

Use the repository's per-stage packages and a local mock pipeline script. Use a disposable dependency directory. Do not install packages into global locations or change system configuration.

## 6. Practical Labs and Implementation Plan

- **Lab 1 — Lockfile behavior:** compare mutable ranges with an immutable lockfile install.
- **Lab 2 — Package scripts:** review a package manifest for lifecycle scripts before installing.
- **Lab 3 — Advisory review:** run a local SCA tool on fake dependency data and interpret severity carefully.
- **Lab 4 — CI hardening review:** inspect a workflow for script injection, excessive token permissions, untrusted checkout, and unpinned actions.
- **Design exercise:** document an SBOM and provenance strategy with limitations.

## 7. Testing and Verification

Verify that lockfile installs are reproducible, secrets are not printed in simulated CI logs, dependency review blocks a deliberately vulnerable change, and branch protection rules are described explicitly. State that clean scans do not prove security.

## 8. Common Mistakes and Misconceptions

- Treating OWASP Top 10 as a complete supply-chain scope.
- Installing with mutable versions in production builds.
- Ignoring lifecycle scripts.
- Assuming `npm audit` finds every issue.
- Giving CI tokens write access by default.
- Checking out fork code in a privileged workflow trigger.

## 9. References

- [Node.js Security Best Practices](https://nodejs.org/en/learn/getting-started/security-best-practices) — dependencies and supply chain.
- [GitHub Actions hardening](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions) — CI risks and mitigations.
- [OWASP ASVS 5.0.0](https://asvs.owasp.org/) — dependency requirements.
- [OSV](https://osv.dev/) — vulnerability database.

## Navigation

- [Learning path](../README.md)
- [Curriculum Stage 17](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-17--software-supply-chain-and-dependency-security)
- [Progress](../../docs/progress/progress.md)
- [Stage specification template](../../docs/templates/stage-spec-template.md)
