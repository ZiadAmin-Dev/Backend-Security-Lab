# Exercises — Stage 12

All exercises are local. No socket, DNS lookup, proxy or external service is contacted; resolver answers and URLs are synthetic.

## Beginner — Recognize the issue

**Task:** In `../examples/vulnerable/src/insecureUrl.ts` and `../examples/vulnerable/src/insecureAddress.ts`, explain why `http://2130706433/admin` passes a filter that blocks the string `127.0.0.1`, and why checking one DNS answer and connecting to another defeats the check. Then name the control that fixes each.

**Expected behavior:** You separate the URL-parsing problem from the address-validation problem and explain that the socket uses an address, not a string.

**Acceptance criteria:**

- [ ] You explain what the WHATWG parser does with `2130706433` and `127.1`.
- [ ] You explain why the address must be pinned and why a second lookup reopens the hole.

## Intermediate — Fix and verify

**Task:** Write a redirect walker model. Re-run scheme, host, address and egress validation on every `Location`, reject an https→http downgrade, stop after three hops, and give each hop its own DNS answer. Add tests for a metadata redirect, a `file:` redirect, a downgrade and a long chain.

**Expected behavior:** One bad hop rejects the whole chain; a valid chain reaches its final hop.

**Acceptance criteria:**

- [ ] No destination is used without validation on that hop.
- [ ] Hop budget and scheme downgrade are enforced.
- [ ] `npm test` and `npm run typecheck` pass.

**Hint 1:** Compare with `../examples/secure/src/redirects.ts` only after trying your own version.
**Hint 2:** A 3xx with no `Location` is a stop, not a next hop.

## Challenge — Repair the URL preview service

**Task:** A preview service accepts any URL, fetches it with automatic redirects, follows `Location` values verbatim, allows `file:` and `gopher:`, has no timeout or size cap, retries every failure immediately, and connects by re-resolving the hostname. Identify the findings, rank them, then write a corrected service with tests. It must:

- parse with one standard parser, reject userinfo and parser-disagreement shapes, and allowlist schemes and ports;
- resolve once, classify every A/AAAA answer after normalising IPv4-mapped and NAT64 forms, and connect only to the pinned address;
- revalidate every redirect hop with a hop budget and no scheme downgrade;
- apply an egress allowlist that also checks the resolved address;
- bound time, response bytes, redirects and retries with jittered backoff;
- keep certificate verification on and use the original hostname for Host and SNI.

**Acceptance criteria:**

- [ ] Decimal loopback, metadata addresses and `file:` are refused.
- [ ] A redirect to a private address and a rebinding second lookup are refused.
- [ ] Oversized responses and exhausted budgets are refused.
- [ ] A valid allowlisted destination with a public, pinned address succeeds.
- [ ] Tests cover every bullet and `npm test` passes.

**Hint 1:** Validation that is not applied at connect time is not a control — DNS rebinding is the whole point.
**Hint 2:** Redirects and content-controlled URLs are new requests, not continuations of the first one.

## Solutions

Complete worked answers with code and tests are in [`solutions/learning-path/12-network-and-ssrf-security/README.md`](../../../solutions/learning-path/12-network-and-ssrf-security/README.md).
