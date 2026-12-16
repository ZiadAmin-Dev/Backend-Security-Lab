# Stage 12 — SSRF, Network, and Server-Side Integration Security

**Status:** Published — tests run; learner completion not recorded.
**Goal:** Secure backend systems that make outbound requests or interact with internal and third-party services.
**Prerequisites:** [Stage 01](../01-web-and-network-foundations/README.md), [Stage 07](../07-input-validation-and-injection/README.md), [Stage 09](../09-rest-api-security/README.md).
**Estimated time:** 180–210 minutes.

## Secure versus insecure — the core idea

We build **two versions of every important decision** in this stage. That is not because one file is "good" and the other "bad" — it is because a security theory only becomes real when you can point at the exact line that breaks it and the exact line that fixes it. The insecure file shows the root cause in isolation; the secure file shows the mitigation with its assumptions exposed.

The theory behind every pair is the same:

1. **Find the boundary.** URL string, hostname, resolved address, redirect target, response bytes, callback URL, Host header, request framing, URL inside content — each is a claim, not a fact.
2. **Name the root cause, not the symptom.** "The filter missed `localhost`" is a symptom. "The socket connected to an address nobody validated" is the root cause.
3. **State attacker capability.** Supply an alternate IP spelling, register a DNS name pointing at loopback, rebind DNS, redirect to metadata, stream a huge body, forge a callback, spoof `X-Forwarded-For`, desync two parsers.
4. **Explain the mitigation mechanism.** Parse once, normalise, classify, allowlist, pin at connect, revalidate every hop, bound resources, verify signatures, reject ambiguity — and *why* each breaks the attack.
5. **Admit the limits.** No real socket, DNS lookup, proxy, metadata endpoint or HTTP server runs. Egress policy must be enforced where the connection actually happens; these tests prove decisions, not production isolation.
6. **Show the proof.** The test that passes on the insecure version's flaw and fails on the secure one, or the reverse.

| Topic | Insecure file | Secure file | Root cause in one line | Topic note |
|---|---|---|---|---|
| URL boundary | `insecureUrl.ts` | `urlBoundary.ts` | Caller URL string treated as the destination | [01 — URL boundary](topics/01-url-boundary.md) |
| Address policy | `insecureAddress.ts` | `addressPolicy.ts` | Address never normalised, checked or pinned | [02 — Address policy](topics/02-address-policy.md) |
| Redirects | `insecureRedirect.ts` | `redirects.ts` | Only the first URL is validated | [03 — Redirects](topics/03-redirects.md) |
| Egress policy | `insecureEgress.ts` | `egressPolicy.ts` | Hostname trust substituted for destination trust | [04 — Egress policy](topics/04-egress-policy.md) |
| Request budget | `insecureBudget.ts` | `requestBudget.ts` | Time, bytes and retries left unbounded | [05 — Request budget](topics/05-request-budget.md) |
| Webhooks | `insecureWebhook.ts` | `webhookReceiver.ts` | No signature freshness, dedupe or method check | [06 — Webhooks](topics/06-webhooks.md) |
| Host header | `insecureHostHeader.ts` | `hostHeader.ts` | Client Host and forwarding values taken as facts | [07 — Host header](topics/07-host-header.md) |
| Framing | `insecureFraming.ts` | `framing.ts` | Two parsers allowed to disagree on request length | [08 — Framing](topics/08-framing.md) |
| Remote fetching | `insecureRemoteFetch.ts` | `remoteFetch.ts` | Content URLs and entities fetched without policy | [09 — Remote fetching](topics/09-remote-fetching.md) |

Read the stage README for the map and the shared theory; open a topic note when you want the full explanation of one pair. This two-layer shape is recorded in [ADR-0010](../../docs/design-decisions/ADR-0010-two-layer-stage-documentation.md).

## 1. Stage Overview

This stage teaches that the destination of an outbound request is established, not declared. After it, the learner can design integrations with explicit scheme, address, redirect, egress and resource controls, and explain why network filtering is a second layer rather than a substitute.

## 2. Prerequisites

Stage 01 for HTTP and networking, Stage 07 for untrusted input boundaries, Stage 09 for API resource limits. No SSRF-specific knowledge is assumed.

## 3. Learning Objectives

- Explain SSRF root cause: an outbound destination derived from untrusted input.
- Validate schemes, hosts, resolved addresses and redirects, not only the URL string.
- Explain DNS rebinding, private/loopback/link-local ranges, mapped IPv6 and metadata endpoints.
- Apply egress allowlists, proxy policy and explicit service-to-service grants.
- Enforce timeouts, response caps and bounded retries with jitter.
- Verify webhook signatures with a constant-time comparison and stop replay.
- Explain host header, forwarding-header and request-framing confusion.
- Harden remote resource fetching and XML parsers against external entities.

## 4. Topics and Subtopics

Nine topic notes carry the depth: [URL boundary](topics/01-url-boundary.md), [address policy](topics/02-address-policy.md), [redirects](topics/03-redirects.md), [egress policy](topics/04-egress-policy.md), [request budget](topics/05-request-budget.md), [webhooks](topics/06-webhooks.md), [host header](topics/07-host-header.md), [framing](topics/08-framing.md), [remote fetching](topics/09-remote-fetching.md). Each explains the problem, mechanism, failure mode, attacker impact, mitigation and limits.

## 5. Practical Backend Context

Nine focused secure modules and nine vulnerable modules, all in memory with synthetic URLs, DNS answers and headers. No real socket, DNS lookup, proxy, metadata endpoint, provider or HTTP server is used. Diagrams are split into an [index](diagrams/README.md) and nine focused flows.

## 6. Practical Labs and Implementation Plan

Labs 1–4 map to the stage README's plan: naive fetch, validated fetch with address pinning, resource controls, and proxy/parser confusion. The remaining modules cover egress, webhooks, host headers and content-controlled fetches. Each has a vulnerable example, a secure implementation and negative tests. The design exercise asks which destinations are allowed and what remains if the application is compromised. Do not point any example at a real internal or external target.

## 7. Testing and Verification

Run `npm install`, `npm test`, `npm run typecheck`. The 57 tests across 18 files prove scheme and parser checks, address classification and pinning, redirect revalidation, egress decisions, budgets, webhook verification, host trust and framing rules. They explicitly do not prove real network isolation, a client's redirect behaviour or a proxy's implementation.

## 8. Common Mistakes and Misconceptions

Blocking `localhost` as a string; checking DNS but connecting by hostname; following redirects without revalidation; allowing `file:`/`gopher:`; treating an allowlisted hostname as a public address; omitting timeouts and size caps; comparing webhook signatures with `===`; trusting `X-Forwarded-For` from the internet; assuming a firewall makes application checks unnecessary.

## 9. References

[OWASP SSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html), [WSTG-INPV-19](https://wstg.owasp.org/v4.2/4-Web_Application_Security_Testing/07-Input_Validation_Testing/19-Testing_for_Server-Side_Request_Forgery/), [OWASP Webhook Security](https://cheatsheetseries.owasp.org/cheatsheets/Webhook_Security_Cheat_Sheet.html), [OWASP Request Smuggling Prevention](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Request_Smuggling_Prevention_Cheat_Sheet.html), [Node.js `net`](https://nodejs.org/api/net.html#class-netblocklist) and the [stage references](references.md).

## Lesson

### 1. Motivation and problem

A decimal IP reaches an admin page. A redirect reaches cloud credentials. A forged webhook ships goods twice. An absolute-form request target rewrites a reset link. Each input passed a check that was answering the wrong question.

### 2. Mental model

An outbound request crosses several boundaries. Parsing knows syntax; DNS knows addresses; policy knows allowed destinations; the connection knows where it actually goes; the budget knows what it may cost. No single check covers them all, and the address used at connect time is the one that matters.

### 3. Technical explanation

Parse with one standards-compliant parser and reject shapes where parsers disagree. Allowlist schemes and ports. Resolve, normalise and classify every address, then pin the exact address you connect to. Re-run all of it on each redirect hop. Bound time, bytes, redirects and retries. Verify webhook signatures in constant time with freshness and deduplication. Allowlist Host, trust forwarding headers only behind your proxies, reject framing ambiguity, and disable external entities in parsers.

### 4. Practical backend example

Secure modules: [urlBoundary.ts](examples/secure/src/urlBoundary.ts), [addressPolicy.ts](examples/secure/src/addressPolicy.ts), [redirects.ts](examples/secure/src/redirects.ts), [egressPolicy.ts](examples/secure/src/egressPolicy.ts), [requestBudget.ts](examples/secure/src/requestBudget.ts), [webhookReceiver.ts](examples/secure/src/webhookReceiver.ts), [hostHeader.ts](examples/secure/src/hostHeader.ts), [framing.ts](examples/secure/src/framing.ts), [remoteFetch.ts](examples/secure/src/remoteFetch.ts). Vulnerable comparisons are in `examples/vulnerable/src/`.

### 5. Vulnerable versus secure implementation

See the comparison table above and the nine topic notes. Every difference is backed by a test that fails on the insecure version.

### 6. Testing and verification

57 tests pass across 18 files. The worked solution adds 8 tests. They prove modelled decisions, not real network isolation or a specific HTTP client's behaviour.

### 7. Trade-offs and real-world context

Connection-time IP pinning needs a client that supports a custom lookup or connect hook while preserving Host and SNI. Allowlists need maintenance but are far harder to bypass than blocklists. IMDSv2 and egress proxies add layers, not certainty. Signature verification plus deduplication costs storage and clock synchronisation. Each trade-off is a risk decision, not a universal rule.

### 8. Common mistakes

String blocklists; second DNS lookups; unchecked redirects; arbitrary schemes; no budgets; `===` on signatures; trusting proxy headers at the edge; leaving framing ambiguity to the product; enabling external entities.

### 9. Exercises and challenges

See [exercises/README.md](exercises/README.md) and the [worked solutions](../../solutions/learning-path/README.md).

### 10. Knowledge check

1. Why does `2130706433` defeat a filter for `127.0.0.1`, and what does the URL parser do with it?
2. Why is checking an address insufficient if the client resolves the hostname again at connect time?
3. What does a valid webhook signature not prove, and which two controls close the gap?
4. Why can an allowlisted hostname still be dangerous?
5. What do these tests prove, and what do they not prove?

### 11. Cleanup

No sockets, servers, DNS queries, temp files or external requests are created. Remove experiment scripts and local `.env` files; never place real callback URLs, tokens or internal hostnames in the lab.

### 12. Completion

Implemented and tested. Record learner completion in [progress.md](../../docs/progress/progress.md).

## Navigation

- [Learning path](../README.md)
- [Previous stage: Stage 11](../11-file-security/README.md)
- [Next stage: Stage 13](../13-business-logic-security/README.md)
- [Topic notes index](topics/README.md)
- [Diagram index](diagrams/README.md)
- [Curriculum Stage 12](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-12--ssrf-network-and-server-side-integration-security)
- [Stage specification template](../../docs/templates/stage-spec-template.md)
- [Progress](../../docs/progress/progress.md)
