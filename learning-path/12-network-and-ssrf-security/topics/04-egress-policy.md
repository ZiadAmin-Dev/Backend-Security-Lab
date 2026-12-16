# 04 — Egress policy and integrations

## 1. The Problem

A service allowlists `assets.example.com`. The attacker controls DNS for that name and points it at `10.0.0.5`, an internal service with no authentication. The hostname check passes and the request reaches the internal service. In another system a subscriber registers `https://169.254.169.254/` as a webhook callback, and the delivery worker becomes a metadata proxy. A hostname is not a destination, and "inside our network" is not a trust boundary.

## 2. The Concept

Decide once, in policy, where the service may connect:

- **Prefer an allowlist** of trusted destinations when the business flow is known. A blocklist is a last resort because every new address form is another bypass.
- **Combine host and address checks.** An allowlisted hostname that resolves to a private address is still denied. Apply the address rule in both modes.
- **Enforce at connect time.** The policy is only real if the client connects to the validated address; otherwise DNS rebinding or a proxy can route elsewhere.
- **Protect metadata explicitly.** Block the link-local metadata addresses and hostnames such as `metadata.google.internal`. On AWS, IMDSv2 adds a token requirement but does not make an SSRF harmless — blocking egress is still the primary control.
- **Service-to-service calls** get their own grants. "It came from inside" is not proof of which service called or what it may do.
- **Egress filtering and proxies** are a second layer: firewalls, network segmentation, and a proxy that enforces destination policy for delivery workers. A proxy chosen by the caller is just another hop they own, so proxy configuration comes from trusted config and uses TLS.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureEgress.ts`](../examples/vulnerable/src/insecureEgress.ts) trusts the hostname alone, blocks only the IPv4 spelling of the metadata IP, accepts a proxy from the request, and treats any non-empty caller as an authorised service.

## 4. Secure Solution

[`examples/secure/src/egressPolicy.ts`](../examples/secure/src/egressPolicy.ts):

- `egressDecision` checks address reachability first, then applies allowlist or blocklist mode to the host.
- `validatedHop` is the single helper that parses the URL, checks the literal host, checks every DNS answer, applies the policy and returns a pinned hop — or `null`.
- `serviceCallAllowed` uses explicit per-caller grants; `proxyIsClientControlled` rejects caller-supplied or plain-HTTP proxies.

## 5. Verification

[`examples/secure/tests/egressPolicy.test.ts`](../examples/secure/tests/egressPolicy.test.ts) proves a private address is denied even for an allowlisted hostname, mapped metadata forms are denied, blocklist mode still checks addresses, stale answers fail, and service/proxy decisions are explicit. The vulnerable tests show each shortcut succeeding.

**Key takeaways:** allowlist known destinations, check addresses in both modes, pin at connect, keep proxies and service identity out of caller hands. Webhook-specific controls are in [06 — Webhook receiver](06-webhooks.md).

Diagram: [04 — Egress policy](../diagrams/04-egress.md). Sources: [OWASP SSRF Prevention — Case 1 and Case 2](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html#cases), [OWASP Webhook Security](https://cheatsheetseries.owasp.org/cheatsheets/Webhook_Security_Cheat_Sheet.html#ssrf-prevention-publisher-side), [AWS IMDSv2](https://aws.amazon.com/blogs/security/defense-in-depth-open-firewalls-reverse-proxies-ssrf-vulnerabilities-ec2-instance-metadata-service/).
