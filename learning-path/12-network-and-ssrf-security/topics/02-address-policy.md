# 02 — Address policy and DNS rebinding

## 1. The Problem

A filter blocks the hostname `localhost`. An attacker registers `preview.attacker.example`, points its `A` record at `127.0.0.1`, and your fetch reads a local admin page. Worse, the first DNS answer is a public IP so your check passes, then the attacker changes the record before the HTTP client connects — DNS rebinding. The socket connects to the address from the *second* lookup, not the one you checked.

## 2. The Concept

A socket connects to an IP address. Everything about the name happens before that. Therefore:

- **Resolve and classify the address**, not just the name. Block loopback (`127.0.0.0/8`, `::1`), RFC 1918 private ranges, link-local (`169.254.0.0/16`, `fe80::/10`), unique-local IPv6 (`fc00::/7`), multicast, unspecified and other non-global ranges.
- **Cloud metadata lives at `169.254.169.254`** (and `fd00:ec2::254` for AWS IPv6). It is in link-local space, which is why a link-local ban covers it — but name it explicitly so the reason is visible. ECS and EKS task credentials sit at other `169.254.*` addresses.
- **Normalise first.** `::ffff:169.254.169.254` is the same host as `169.254.169.254`. A NAT64 address such as `64:ff9b::a9fe:a9fe` can reach it too. A check that only matches IPv4-shaped strings is bypassed.
- **Check every A and AAAA answer.** One private answer is enough to refuse; picking "the good one" is a gamble.
- **Pin the address.** Resolve once, validate, then make the HTTP client connect to that exact IP while keeping the original hostname for the `Host` header, TLS SNI and certificate verification. A second lookup between check and connect defeats the whole control.
- **Expire answers** with a short freshness window. Long-lived DNS results widen the rebinding window.

In production, a hostname allowlist plus address checks is the strong case; where arbitrary public destinations must be allowed, address checks are the blocklist fallback. Network egress filtering is defence in depth, not a replacement.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureAddress.ts`](../examples/vulnerable/src/insecureAddress.ts) blocks two strings and then performs a second lookup at connect time. The test shows a public answer for the check and `169.254.169.254` for the connection.

## 4. Secure Solution

[`examples/secure/src/addressPolicy.ts`](../examples/secure/src/addressPolicy.ts):

- `normalizeAddress` unmaps IPv4-mapped IPv6 and NAT64 answers before comparison.
- `classifyAddress` returns the range and whether the address is globally reachable.
- `pinValidatedDestination` resolves once, rejects stale answers and any non-public address, and returns the exact address to dial.
- `connectUsesPin` proves the validated address and the connected address are the same.

Node offers `net.BlockList` with CIDR rules for real deployments; this lab models the classification directly so you can see each range and the normalisation step.

## 5. Verification

[`examples/secure/tests/addressPolicy.test.ts`](../examples/secure/tests/addressPolicy.test.ts) covers loopback, private, link-local, metadata, IPv6, mapped and NAT64 forms; it shows stale, private and mixed answers refused and a rebinding connection rejected. The vulnerable tests show the string list and second lookup failing.

**Key takeaways:** classify the address after normalisation, check all answers, pin the validated IP, expire DNS answers. TLS still verifies the original hostname — see [09 — Remote fetching](09-remote-fetching.md).

Diagram: [02 — Address policy](../diagrams/02-address.md). Sources: [OWASP SSRF Prevention — Deny-list](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html#deny-list-last-resort), [IANA IPv4 special registry](https://www.iana.org/assignments/iana-ipv4-special-registry/iana-ipv4-special-registry.xhtml), [Node.js `net.BlockList`](https://nodejs.org/api/net.html#class-netblocklist).
