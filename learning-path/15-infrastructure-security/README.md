# Stage 15 — Configuration, Infrastructure, and Runtime Security

**Status:** Planned — no lessons are implemented yet.

## 1. Stage Overview

This stage teaches how to secure the environment in which backend applications run. It matters because a secure application with insecure configuration still fails. The stage relates to environment variables, debug mode, headers, TLS, proxies, host validation, process permissions, containers, and cloud IAM. After completing it, the learner can identify deployment misconfigurations and apply basic hardening.

## 2. Prerequisites

- [Stage 00](../00-security-orientation/README.md) — lab isolation.
- [Stage 01](../01-web-and-network-foundations/README.md) — TLS and proxy concepts.
- [Stage 12](../12-network-and-ssrf-security/README.md) — egress and network boundaries.

## 3. Learning Objectives

- Validate configuration at startup and separate development from production settings.
- Explain risks of debug mode, default credentials, and secrets in environment files or images.
- Configure security headers, TLS, trusted proxy settings, and host validation.
- Run processes as non-root with least filesystem and network permissions.
- Explain Node.js permission model options and their current stability.
- Apply container hardening: minimal images, non-root users, capabilities, read-only filesystems, and secret handling.
- Explain cloud IAM, workload identity, object storage permissions, and infrastructure as code security.
- Verify deployment assumptions with a checklist and configuration tests.

## 4. Topics and Subtopics

**Application configuration.** Environment variables, secret management, default credentials, debug mode, configuration drift, rotation, and startup validation. Development conveniences must not survive into production.

**Server and runtime.** Security headers, TLS configuration, reverse proxies, trusted proxy headers, host validation, Linux permissions, non-root processes, process isolation, file permissions, egress controls, firewall rules, and segmentation.

**Containers and cloud.** Docker images, user and capability settings, read-only filesystems, container secrets, networking, cloud IAM, workload identity, secret managers, object storage permissions, database isolation, infrastructure as code, Kubernetes basics, and runtime monitoring.

## 5. Practical Backend Context

Use a local service with a development and a production configuration file, a local reverse proxy, and a simple container definition. Use dummy secrets and a disposable environment. Do not modify the real machine's security settings.

## 6. Practical Labs and Implementation Plan

- **Lab 1 — Configuration validation:** missing or invalid settings cause a safe startup failure, not silent debug mode.
- **Lab 2 — Headers and proxy trust:** security headers, host validation, and spoofed forwarded headers.
- **Lab 3 — Least privilege:** non-root process, restricted file permissions, and minimal capabilities in a local container.
- **Lab 4 — Cloud and Kubernetes review:** review IAM and manifest examples for excessive permissions and exposed secrets.
- **Design exercise:** produce a deployment checklist with explicit trust assumptions.

## 7. Testing and Verification

Test startup validation, header presence, host rejection, and proxy header handling. Review container definitions and manifests for privileged settings. Verify no secret appears in images, logs, or configuration files. Mark each checklist item with evidence rather than assumption.

## 8. Common Mistakes and Misconceptions

- Leaving debug mode enabled in production.
- Trusting `X-Forwarded-*` headers from any client.
- Running containers as root with a writable filesystem.
- Copying secrets into images.
- Assuming a private network makes a service trustworthy.
- Treating a clean configuration scan as proof of security.

## 9. References

- [Node.js Security Best Practices](https://nodejs.org/en/learn/getting-started/security-best-practices) — runtime hardening.
- [Docker Engine security](https://docs.docker.com/engine/security/) — daemon and container isolation.
- [Kubernetes security overview](https://kubernetes.io/docs/concepts/security/overview/) — control plane and workload protection.
- [OWASP ASVS 5.0.0](https://asvs.owasp.org/) — configuration verification.

## Navigation

- [Learning path](../README.md)
- [Curriculum Stage 15](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-15--configuration-infrastructure-and-runtime-security)
- [Progress](../../docs/progress/progress.md)
- [Stage specification template](../../docs/templates/stage-spec-template.md)
