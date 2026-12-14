# Stage 01 — Web, HTTP, and Network Security Foundations

**Status:** Published — tests run; learner completion not recorded.
**Goal:** Understand the environment in which backend applications communicate and the browser/server security model.
**Prerequisites:** [Stage 00](../00-security-orientation/README.md).
**Estimated time:** 90–120 minutes.

The topic list comes from [Stage 01 in the curriculum](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-01--web-http-and-network-security-foundations).




## 1. Stage Overview

Web, HTTP, network, transport, and browser security foundations. It matters because backend decisions sit on these layers. Relates to proxies, TLS, cookies, and API endpoints. The learner can trace a browser-to-backend request and separate browser rules from server access control.


## 2. Prerequisites

[Stage 00](../00-security-orientation/README.md). Basic HTTP familiarity helps but is introduced here.


## 3. Learning Objectives

Describe TCP/IP, DNS, proxies, and TLS at a level needed for backend security; explain methods, headers, origin, and caching; explain why CORS is not authorization; and interpret local HTTP test results.


## 4. Topics and Subtopics

Networking basics, HTTP fundamentals, transport security, and the browser security model. Each topic explains the mechanism, the failure mode, the attacker impact, the mitigation, and its limits. Depth: conceptual model plus one local example.


## 5. Practical Backend Context

Local loopback HTTP servers comparing Origin-based checks with server-side token checks; mocked proxy headers; dummy data.


## 6. Practical Labs and Implementation Plan

Vulnerable server trusting `Origin`; secure server authenticating on the server; tests for missing Origin, wrong token, allowed and disallowed origins, and method restrictions; design exercise mapping browser versus server decisions.


## 7. Testing and Verification

Run `npm test` and `npm run typecheck`; confirm 401 without a token and correct CORS headers. State that HTTP-level tests do not prove browser enforcement or TLS configuration.


## 8. Common Mistakes and Misconceptions

Treating CORS as authorization; trusting `Origin` or `Referer` as identity; using `0.0.0.0` in a lab; assuming HTTPS implies authorization; forgetting `Vary: Origin`.


## 9. References

MDN CORS and Origin, Node.js HTTP docs, OWASP WSTG 4.2, and the [stage references](references.md).
## Lesson

### 1. Motivation and problem

A developer builds an API and notices that cross-origin browser requests fail. They add a check: "if `Origin` is not our frontend, return 403." The errors disappear in the browser, so they assume the API is protected.

It is not. `Origin` is a header the client sends. A command-line client simply omits it, and the check is skipped. The browser's CORS rule only decides whether *JavaScript running in a page* may read a response; it does not decide whether the server should answer the request.

This stage builds the mental model needed to see that distinction: which decisions belong to the network, which to the browser, and which to the server.

### 2. Mental model

#### Networking basics

A backend request travels through several layers. Each layer can add or remove security properties:

| Layer | Idea | Security relevance |
|---|---|---|
| TCP/IP | IP addresses, ports, TCP vs UDP | Which hosts and services can connect |
| DNS | Names resolve to addresses | Name resolution can be redirected or poisoned |
| Routing and NAT | Packets move across networks | Private addresses are not reachable from the public internet by default |
| Firewalls and proxies | Forward/reverse proxies, segmentation | Can filter or add headers; must be configured explicitly |
| TLS | Encryption in transit, certificates, HTTPS | Protects data on the wire; does not authorize a user |

Learn these terms well enough to trace a request from a browser to a backend. Do not assume "internal network" means trusted — that is a Stage 19 topic.

#### HTTP fundamentals

An HTTP request has a method, a path, headers, and often a body. The response has a status code, headers, and a body.

- Safe methods (GET, HEAD, OPTIONS) should not change state. Idempotent methods (GET, PUT, DELETE) can be repeated with the same intended effect. POST is neither safe nor idempotent in general.
- `Host` identifies the target virtual host. `Origin` identifies who initiated a cross-origin request. `Referer` can include a path and is privacy-sensitive.
- Caching, `Content-Type`, character encoding, and `Content-Length`/`Transfer-Encoding` all affect how a response is interpreted.
- HTTP/1.1, HTTP/2, and HTTP/3 differ in transport, not in the authorization rules a backend must enforce.

#### Browser security model

An **origin** is scheme + host + port. The same-origin policy limits how a document from one origin interacts with resources from another.

CORS is an HTTP-header mechanism: a server tells a browser which origins may read a cross-origin response. Details are in [MDN's CORS guide](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS). The `Origin` header contains only scheme, hostname, and port, and may be `null` ([MDN Origin](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Origin)).

Two consequences matter here:

1. CORS failures are enforced by the browser. A non-browser client ignores them.
2. `Origin` is a client-supplied claim, not proof of identity or permission.

A request-boundary diagram is in [diagrams/request-boundaries.md](diagrams/request-boundaries.md).

### 3. Technical explanation

Trace one browser-to-backend request:

1. The browser resolves DNS, opens a TCP connection, and negotiates TLS for HTTPS.
2. It sends a request with `Host`, `Origin` (for cross-origin requests), cookies if allowed, and other headers.
3. A reverse proxy may terminate TLS and forward the request. Trusted-proxy settings matter here (Stage 15).
4. The backend handler runs. Only now does server-side authentication and authorization happen.
5. The response returns through the proxy. The browser checks CORS headers before exposing the body to JavaScript.

TLS protects data in transit. It does not say whether the caller may read a particular record. CORS protects browser readers from silently reading another origin's data. It does not stop a request from reaching the server, and it is not a substitute for authorization.

### 4. Practical backend example

Both examples are small Node.js HTTP servers that listen on `127.0.0.1` and return dummy data:

- Vulnerable: [examples/vulnerable/src/server.ts](examples/vulnerable/src/server.ts)
- Secure: [examples/secure/src/server.ts](examples/secure/src/server.ts)

The tests start each server on a random loopback port, send local requests, and close the server afterwards. This is the Stage 01 practical work: inspect local HTTP requests and responses and see who enforces each rule.

### 5. Vulnerable versus secure

> **Warning: Intentionally Vulnerable Training Code**
>
> Run the vulnerable example only in the isolated local lab. Do not deploy it or connect it to real systems.

#### Vulnerable implementation

```ts
const origin = req.headers.origin;
if (origin !== undefined && origin !== ALLOWED_ORIGIN) {
  res.writeHead(403);
  res.end('Forbidden');
  return;
}
// no authentication check
res.end(JSON.stringify({ data: DUMMY_DATA }));
```

**What is wrong:** the only gate is a client-supplied header, and it is skipped when the header is missing.

**Why it is wrong:** a `curl` request has no `Origin` by default, so it receives the data. A non-browser client can also set any `Origin` it likes.

**How it is demonstrated safely:** tests call the loopback server with no `Origin` and receive `200` with dummy data.

#### Secure implementation

```ts
if (req.headers.authorization !== `Bearer ${expectedToken}`) {
  res.writeHead(401);
  res.end('Unauthorized');
  return;
}
if (origin === ALLOWED_ORIGIN) {
  headers['Access-Control-Allow-Origin'] = origin;
  headers.Vary = 'Origin';
}
```

**Why it works:** the server checks a credential before returning data, independent of the browser. CORS headers are added afterwards only for the allowed browser origin. A disallowed origin still receives a response for an authorized client, but browser script code cannot read it.

**Limitations:** the token here is a dummy static value. Real authentication, cookies, CSRF, TLS, and proxy configuration belong to Stages 04, 05, 08, and 15. `Origin: null` is possible and must not be treated as an identity.

#### Comparison

| Aspect | Vulnerable | Secure |
|---|---|---|
| Who decides access | Browser header check, skipped when absent | Server-side token check |
| Non-browser client | Gets data | Rejected without token |
| CORS role | Mistaken for authorization | Browser read policy only |
| Remaining risk | Unauthorized data access | No TLS, sessions, or CSRF protection yet |

### 6. Testing and verification

From `learning-path/01-web-and-network-foundations/`:

```sh
npm install
npm test
npm run typecheck
```

Vulnerable tests prove the missing-`Origin` flaw and the 403 for a disallowed origin. Secure tests prove: no token → 401, wrong token → 401, valid token → 200, allowed origin gets a CORS header plus `Vary: Origin`, disallowed origin gets no CORS header, and `POST` returns 405.

The tests prove local response behavior only. They do **not** prove that a real browser blocks the response, that TLS is configured, or that the API is secure.

### 7. Trade-offs and real-world context

Checking `Origin` is useful for reducing browser-side exposure and for CSRF defence in depth (Stage 08), but it must never be the only access check. The cost of a proper server-side check is that every client needs a credential, which adds lifecycle work — that is Stage 04 and Stage 05.

In production, a reverse proxy often terminates TLS and forwards requests. The backend must know which proxy headers it trusts; otherwise an attacker can spoof client information. That is Stage 15.

### 8. Common mistakes

- Treating CORS as authentication or authorization.
- Assuming a missing `Origin` means a safe request.
- Trusting `Referer` or `Origin` as proof of identity; both are client-controlled.
- Using `Access-Control-Allow-Origin: *` together with credentials.
- Assuming HTTPS means the endpoint is authorized.
- Allowing state changes through GET.
- Forgetting `Vary: Origin` when the CORS header depends on `Origin`.
- Exposing a lab server on `0.0.0.0` instead of `127.0.0.1`.

### 9. Exercises

See [exercises/README.md](exercises/README.md). Complete reference answers with working code and tests are in [`solutions/`](../../solutions/learning-path/README.md).

### 10. Knowledge check

1. Trace which layers decide DNS resolution, TLS, CORS readability, and authorization.
2. Why does a missing `Origin` header not make a request safe?
3. What does `Access-Control-Allow-Origin` tell a browser, and what does it not tell a server?
4. Why are `Vary: Origin` and an explicit origin needed when credentials are used?
5. What do the secure tests prove, and what do they not prove?

### 11. References

See [references.md](references.md).

### 12. Cleanup

The tests close every server they start. If you run a server manually:

1. Stop the process with Ctrl+C.
2. Confirm no listener remains on the chosen loopback port.
3. Delete a local `.env` file you created; keep `.env.example` only.

### Completion

This lesson is implemented and its tests were run. The learner completes it by tracing a local request, explaining the browser/server split, and answering the knowledge check without copying. Record that in [progress.md](../../docs/progress/progress.md).

## Navigation

- [Learning path](../README.md)
- [Curriculum Stage 01](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-01--web-http-and-network-security-foundations)
- [Stage specification template](../../docs/templates/stage-spec-template.md)
- [Progress](../../docs/progress/progress.md)
