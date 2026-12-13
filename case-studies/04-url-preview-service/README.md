# Case Study 04: URL Preview Service

**Status:** Planned — not implemented.

**Purpose:** Practice outbound request and SSRF defenses.

## Possible features

- Submit a URL.
- Fetch metadata from an allowed destination.
- Return a limited preview.
- Cache safe results.

## Security focus

Scheme validation, DNS resolution, private IP restrictions, redirect handling, response size limits, timeouts, and egress controls.

## Related stages

- [Stage 12 — Network and SSRF security](../../learning-path/12-network-and-ssrf-security/README.md)
- [Stage 14 — Reliability and availability](../../learning-path/14-reliability-and-availability/README.md)

## Safety note

This lab must use controlled local mocks. Never point it at internal corporate networks, cloud metadata endpoints, or third-party systems.

## Navigation

- [Case studies index](../README.md)
- [Curriculum description](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#164-url-preview-service)
- [Case-study template](../../docs/templates/case-study-template.md)
