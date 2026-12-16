# Secure network and SSRF examples

Nine focused modules map to the Stage 12 roadmap topics:

| Module | Topics |
|---|---|
| `urlBoundary.ts` | Scheme allowlist, userinfo, parser disagreement, rebuilding the request |
| `addressPolicy.ts` | Private/loopback/link-local/metadata ranges, IPv6 mapping, DNS rebinding, pinning |
| `redirects.ts` | Revalidate every hop, scheme downgrade, hop budget |
| `egressPolicy.ts` | Allowlist vs blocklist, address checks in both modes, proxies, service grants |
| `requestBudget.ts` | Timeouts, byte caps, bounded redirects, idempotent retries with jitter |
| `webhookReceiver.ts` | HMAC with constant-time compare, freshness, deduplication, callback URL checks |
| `hostHeader.ts` | Host allowlist, origin-form targets, trusted-proxy forwarding chain |
| `framing.ts` | CL/TE ambiguity, HTTP/2 downgrade validation, defensive body handling |
| `remoteFetch.ts` | External references, XXE flags, TLS hostname verification, address pin |

Comments are written conversationally to explain *why* each decision matters. Every value is synthetic: no real socket, DNS lookup, proxy, metadata endpoint, provider or parser is used.

Run from `learning-path/12-network-and-ssrf-security/`:

```sh
npm install
npm test
npm run typecheck
```

## Limits

These tests prove modelled decisions, not real network isolation, a specific HTTP client's redirect behaviour, or a proxy's implementation. Real deployments need connection-time address enforcement, maintained parsers, isolated egress, and configuration reviewed against the production network.
