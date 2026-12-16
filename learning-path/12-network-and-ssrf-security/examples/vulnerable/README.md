# Vulnerable network and SSRF examples

> **Warning: Intentionally Vulnerable Training Code**
>
> These modules contain deliberate weaknesses. Run them only in the local lab. Do not deploy them, use real credentials, point them at internal networks, cloud metadata, or third-party systems.

The examples are split by topic, not packed into one file:

- `insecureUrl.ts` — raw URL as fetch target, userinfo trick read by a string split
- `insecureAddress.ts` — string blocklist, second lookup at connect time
- `insecureRedirect.ts` — validate the first URL, follow every `Location` blindly
- `insecureEgress.ts` — hostname-only trust, incomplete blocklist, caller-supplied proxy
- `insecureBudget.ts` — no timeout, no byte cap, immediate unlimited retries
- `insecureWebhook.ts` — `===` signature compare, replayable events, any method
- `insecureHostHeader.ts` — unowned host, absolute-form target, trusted X-Forwarded-For
- `insecureFraming.ts` — Content-Length wins over Transfer-Encoding, socket reuse
- `insecureRemoteFetch.ts` — external entities, any scheme, TLS can be disabled

Each test documents one failure. The matching secure modules are in `examples/secure/src/`. No socket, DNS query, proxy or external service is contacted: resolver answers and URLs are synthetic.

Run from `learning-path/12-network-and-ssrf-security/`:

```sh
npm install
npm test
```
