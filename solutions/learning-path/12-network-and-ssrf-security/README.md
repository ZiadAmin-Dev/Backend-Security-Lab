# Solutions — Stage 12

Complete worked answers for the [Stage 12 exercises](../../../learning-path/12-network-and-ssrf-security/exercises/README.md).

## Beginner — Recognize the issue

`parseDestination` in `insecureUrl.ts` is a string split, so `http://2130706433/admin` is never normalised: `2130706433` is `127.0.0.1` and `127.1` is the same host. A blocklist of the literal string `127.0.0.1` misses both. The fix is to parse with one standards-compliant parser and classify the resulting canonical address.

`insecureAddress.ts` checks one DNS answer and then connects using a second lookup. DNS rebinding changes the answer between those two events, so the socket reaches a host nobody checked. The fix is to resolve once, validate every answer, and connect to the exact pinned address while keeping the original hostname for `Host` and SNI.

## Intermediate — Fix and verify

Full implementation: [`examples/secure/src/redirects.ts`](../../../learning-path/12-network-and-ssrf-security/examples/secure/src/redirects.ts)
Full tests: [`examples/secure/tests/redirects.test.ts`](../../../learning-path/12-network-and-ssrf-security/examples/secure/tests/redirects.test.ts)

Core of the fix:

```ts
if (index >= maxHops) return { ok: false, reason: 'Redirect budget exhausted' };
const next = validate(response.location, index);
if (next === null) return { ok: false, reason: 'Redirect target failed validation' };
if (current.scheme === 'https' && next.scheme === 'http') return { ok: false, reason: 'Scheme downgrade' };
```

The tests prove a valid chain passes, a metadata or `file:` hop fails revalidation, a downgrade is refused, and a long chain exhausts the budget. Every hop carries its own DNS answer so re-pinning happens at the right time.

## Challenge — Repair the URL preview service

### Findings

| # | Finding | Root cause | Fix |
|---:|---|---|---|
| 1 | `file:` and `gopher:` URLs accepted | No scheme allowlist | Parse once, allowlist `http`/`https` and default ports |
| 2 | Decimal loopback passes a `localhost` filter | String check instead of canonical address | Normalise and classify the resolved address |
| 3 | Metadata endpoint reachable | Link-local range not blocked | Block all non-global ranges, name metadata explicitly |
| 4 | DNS rebinding at connect | Second lookup after validation | Pin the checked IP and dial exactly that address |
| 5 | Redirect to a private service | Only the first URL validated | Revalidate and re-pin every hop, cap hop count, reject downgrade |
| 6 | Hostname allowlisted but resolves privately | Host trust substituted for address trust | Apply egress decision to host *and* address in both modes |
| 7 | Huge response, hanging peer, endless retries | No budgets | Time, byte, redirect and retry budgets with jittered backoff |
| 8 | TLS can be weakened / SNI wrong | Verification treated as caller option | Require verification and the original hostname as SNI |

Findings 4 and 5 matter most together: a service that validates once and connects by hostname can be walked from an allowed preview into cloud credentials.

### Complete corrected implementation

File: [`src/secureUrlPreview.ts`](src/secureUrlPreview.ts)

```ts
const destination = parseDestination(request.rawUrl);
const pinned = pinValidatedDestination(destination.host, destination.port, request.resolution, now);
if (egressDecision(destination.host, pinned.address, egress) !== 'allow') return deny('Destination is not allowed');
const chain = safeRedirectChain(initial, request.redirectResponses, validateHop, budget.maxRedirects);
if (!chain.ok || !connectUsesPin(chain.final, request.connectedAddress)) return deny('Connection skipped address validation');
```

It composes the stage's secure modules rather than restating their rules. No client text reaches a path, a connection address or an error message. Denials are generic; internal addresses stay out of the response.

### Tests that verify the fix

File: [`tests/secureUrlPreview.test.ts`](tests/secureUrlPreview.test.ts)

```ts
it('refuses an alternate IP spelling and a literal metadata address', () => {
  expect(previewUrl(request({ rawUrl: 'http://2130706433/admin' }), policy).status).toBe(403);
  expect(previewUrl(request({ rawUrl: 'https://169.254.169.254/latest/' }), policy).status).toBe(403);
});

it('refuses a rebinding attempt at connect time', () => {
  expect(previewUrl(request({ connectedAddress: '127.0.0.1' }), policy).status).toBe(403);
});
```

The remaining tests cover a valid pinned preview, private DNS answers, `file:`, redirect revalidation (bad and good hops), TLS settings, time/size budgets, hop exhaustion and generic denial reasons.

### Verification actually performed

```sh
cd solutions/learning-path/12-network-and-ssrf-security
../../../learning-path/12-network-and-ssrf-security/node_modules/.bin/vitest.cmd run
```

Result: **1 test file passed, 9 tests passed** with Vitest 3.2.7. The stage suite was run separately: **18 files, 57 tests passed**, and `tsc --noEmit` produced no errors.

### Limitations and residual risk

No socket, DNS resolver, proxy, metadata endpoint, provider or HTTP server is involved. DNS answers, redirect chains and the "connected" address are inputs supplied by the test, so the tests prove the decision logic but not a real client's ability to connect to a pinned IP, a proxy's enforcement, or network isolation. Production needs connection-time enforcement inside the HTTP client, redirect handling with the same checks, a maintained address classifier for new IPv6 forms, egress filtering as a second layer, parser and renderer sandboxes, and signature verification with persisted idempotency for webhooks.

## Safety note

All URLs, hosts, addresses, tokens and event IDs are fake. Never point this lab at internal networks, cloud metadata endpoints, third-party systems, or real webhook providers.
