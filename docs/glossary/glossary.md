# Glossary

Plain-English definitions of standard security terms used in this repository. Standard terminology stays in English. For a broader source, see the [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/).

## A

**ABAC (Attribute-Based Access Control)** — Access decisions based on attributes of the subject, object and environment, combined with policies. It supports fine-grained least privilege.

**ACL (Access Control List)** — A per-object list stating which subjects may perform which actions on that object.

**Allowlist** — A rule that defines exactly what is accepted. Everything else is refused by default. Preferred over a blocklist, which tries to list every bad value and misses the next one.

**API inventory** — A record of the API hosts, versions, environments, exposure and deprecation state that actually run. Documentation alone is not an inventory; attackers find unlisted hosts and old versions by enumeration.

**Attack surface** — The set of places where an attacker can interact with a system: endpoints, inputs, files, dependencies, and configuration.

**Attack vector** — The path an attacker uses to reach a weakness.

**Authentication** — Establishing who a user or service is. It answers "who are you?" and is different from **authorization**, which is listed below.

**Authorization** — Deciding whether an authenticated identity may perform an action or access a resource. It answers "what may you do?".

**Availability** — The property that a system works when needed. Loss of availability is a denial of service.

## B

**BOLA (Broken Object Level Authorization)** — Accessing another user's object by changing an identifier, because the server does not check ownership.

**BFLA (Broken Function Level Authorization)** — A user reaching a function or endpoint meant for a different role.

**BOPLA (Broken Object Property Level Authorization)** — A user reading or changing fields of an object they should not access, often through mass assignment or excessive data exposure.

## C

**CIA triad** — Confidentiality, Integrity, and Availability: three core security properties.

**Clickjacking** — An attacker frames a page and overlays a misleading interface so the user clicks a different control than the one they see. Prevented with framing headers, not JavaScript frame-busters.

**CSWSH (Cross-Site WebSocket Hijacking)** — A malicious page opens a WebSocket to a site where the victim is authenticated; the browser attaches cookies automatically. Prevented with WSS, an exact Origin allowlist and message-level authorization.

**CORS (Cross-Origin Resource Sharing)** — A browser-enforced, HTTP-header mechanism that decides whether page script code may read a response from another origin. It is not authentication or authorization.

**Confidentiality** — Information is available only to those allowed to see it.

**Content-Disposition** — A response header that tells a browser to display content inline or download it as an attachment. Uploaded HTML should be delivered as an attachment so it cannot script in the application's origin.

**Confused deputy** — A component with authority that is tricked into using it for a caller who lacks that authority. The fix is to check the caller's permission as well as the component's own.

**CSP (Content Security Policy)** — A browser-enforced policy limiting which scripts and resources a page may load or execute. A strict policy uses a fresh nonce or hash; it is defence in depth, not a fix for XSS.

**CSRF (Cross-Site Request Forgery)** — A browser sends a state-changing request to a site where the user is authenticated, without the user's intent. Relevant when credentials are attached automatically.

## D

**Decompression bomb** — A small compressed file that expands to a huge size when extracted, exhausting disk or memory. Bound entry count, total uncompressed size and expansion ratio before extraction.

**Defense in depth** — Using several independent controls so that failure of one does not expose the system.

**Deny by default** — If access is not explicitly allowed, it is refused.

**DOM-based XSS** — XSS caused by client-side JavaScript passing untrusted data into an unsafe sink such as `innerHTML`. It can occur entirely in the browser without the payload appearing in the server response.

## E

**Envelope encryption** — Encrypting data with a data-encryption key (DEK) and storing that key encrypted under a separate key-encryption key (KEK). The KEK lives apart from the data, so obtaining one copy is not enough.

**Exploit** — Code, input, or a technique that takes advantage of a vulnerability.

## F

**Fail securely** — When something goes wrong, the system ends in a safe state (often deny or stop) rather than an open or privileged one.

## H

**HSTS (HTTP Strict Transport Security)** — A response header telling browsers to use HTTPS for a site before any request is sent over plain HTTP. It only has effect when the site is served over HTTPS.

**Horizontal privilege escalation** — Accessing another user's resources at the same privilege level, often by changing an object id.

**HTTP-only cookie** — A cookie flag that prevents JavaScript from reading the cookie. It reduces the impact of XSS but is not a fix for XSS.

## I

**Idempotency** — Repeating the same operation has the same effect as performing it once. Important for retries and webhooks.

**Injection** — Untrusted data is passed to an interpreter as part of a command, query, template or structured message, changing its meaning. The root cause is that data and instructions share one channel.

**Input validation** — Checking that data meets the application's expected type, format, length and meaning at a trust boundary. It reduces malformed input; it does not replace parameterization, authorization or output encoding.

**Integrity** — Data is not changed by unauthorized parties, and changes are detectable.

## L

**LDAP injection** — Untrusted input changes the meaning of an LDAP search filter, for example by closing a clause and adding another. Prevent it with correct filter escaping and allowlists.

**Least privilege** — Give a user, process, or service only the permissions it needs, for no longer than needed.

**Log injection** — Untrusted data containing carriage return or line feed is written into a line-based log, creating a forged event under another identity. Prevent it with structured logs, escaping and bounded fields.

## M

**MFA (Multi-Factor Authentication)** — Requiring more than one kind of evidence of identity, such as a password plus a one-time code.

**Magic bytes** — The first bytes of a file that identify its actual format. Checking them is stronger than trusting a declared Content-Type, but says nothing about active content inside the file.

**Mass assignment** — Letting a client set server-side fields it should not control, such as a role or ownership field.

## N

**Nonce** — A value unique to one response or request. In CSP, a fresh nonce lets only server-written scripts execute; reusing it lets an attacker copy it into an injected tag.

**Normalization** — Converting text to one agreed form before comparison, so equivalent strings compare equally. It is not sanitization and does not replace output encoding.

## O

**OAuth 2.0** — An authorization framework that lets an application obtain limited access to a resource. It is not an authentication protocol by itself.

**OIDC (OpenID Connect)** — An identity layer on top of OAuth 2.0 that provides ID tokens for authentication.

**Origin** — The scheme, hostname, and port that caused a request. The `Origin` header is supplied by the client and may be absent or `null`; it is not proof of identity.

**Open redirect** — A redirect that follows an attacker-influenced URL, often using a trusted domain as the visible prefix. Prevented by mapping keys to fixed targets or validating parsed URL components.

**Output encoding** — Converting a value into the syntax of the place it will be rendered, such as HTML text, an attribute or a URL. The correct encoding depends on the output context and is applied at output, not once at input.

## P

**Parameterized query** — Sending SQL text and values separately so input is treated as data, not SQL syntax.

**PII (Personally Identifiable Information)** — Information that can identify a person, directly or indirectly. Classification, minimization, masking and retention rules exist largely because of it.

**PEP / PDP (Policy Enforcement Point / Policy Decision Point)** — The PDP evaluates rules and returns allow or deny; the PEP stops or permits the request based on that answer. Keeping them separate lets one policy serve many enforcement points.

**Policy-based access control** — An approach that separates authorization rules (policy) from the code that enforces them, so decisions are consistent across routes, services and workers.

**Presigned URL** — A URL with a time-limited signature that grants access to one object without the caller having credentials. Keep the lifetime short and bind the signature to the object and operation.

**Prototype pollution** — Writing attacker-controlled keys such as `__proto__` into an object so that ordinary objects inherit unexpected properties, often through an unsafe recursive merge.

## R

**Rate limiting** — bounding how often a client may call an API, usually per client and per operation class. Counts alone miss expensive work, so cost-based limits are often added.

**RLS (Row-Level Security)** — A database mechanism that filters rows per user. Table owners, superusers and roles with `BYPASSRLS` normally bypass it; `FORCE ROW LEVEL SECURITY` makes owners subject to it.

**ReBAC (Relationship-Based Access Control)** — Access decisions based on relationships between identities and resources.

**ReDoS (Regular Expression Denial of Service)** — A regular expression that backtracks catastrophically on certain input and blocks the event loop or a worker.

**Residual risk** — Risk that remains after mitigations are applied.

**Risk** — The chance that a threat exploits a weakness and causes harm, usually considered with likelihood and impact.

**RBAC (Role-Based Access Control)** — Permissions are attached to roles, and users are assigned roles.

## S

**Sanitization** — Changing untrusted data into a safer form. It is easy to get wrong and does not replace validation, parameterization or context-aware output encoding.

**SECURITY DEFINER** — A database function attribute that runs the function with its owner's privileges instead of the caller's. Safe use requires a pinned `search_path` with `pg_temp` last and no default PUBLIC execute.

**search_path** — The ordered list of database schemas used to resolve unqualified names. A writable schema early in it lets another user shadow tables or functions.

**Same-origin policy** — A browser rule that limits how a document from one origin can interact with resources from another origin.

**SameSite** — A cookie attribute controlling whether a browser sends the cookie with cross-site requests. `Lax` and `Strict` reduce CSRF and some framing-based risks; neither replaces CSRF tokens or framing headers.

**Session fixation** — An attacker forces or reuses a session identifier before the victim logs in.

**SSRF (Server-Side Request Forgery)** — A server is tricked into making an outbound request to a destination the attacker chooses, often an internal service.

**SSTI (Server-Side Template Injection)** — Untrusted input becomes template source or is evaluated as template code by the engine. Keep templates in code and pass input only as data.

**STRIDE** — A threat-modeling mnemonic: Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege.

## T

**Threat** — A possible cause of harm, such as an attacker, a bug, or an accident.

**TOCTOU (Time-of-Check to Time-of-Use)** — A flaw where a condition is checked and then used later, after the state has changed.

**Token bucket** — A rate-limiting model where tokens accumulate over time up to a cap and each request spends some. It permits short bursts while refusing sustained floods.

**Type assertion** — A TypeScript construct (`as T`) that tells the compiler what to assume. It performs no runtime check.

## V

**Vertical privilege escalation** — Reaching functions or data reserved for a higher privilege level, such as a customer calling an admin endpoint.

**Vulnerability** — A weakness in code, design, or configuration that can be exploited to harm a security property.

## X

**XPath injection** — Untrusted input becomes part of an XPath expression's syntax. Prevent it with fixed expressions and bound variables, not by concatenating strings.

**XSS (Cross-Site Scripting)** — Untrusted data is rendered as executable script in a browser. Prevention depends on output context and safe rendering, not a generic input blacklist.

**Webhook** — An HTTP callback where a publisher pushes an event to a subscriber's URL. The endpoint is public unless the subscriber verifies a signed raw body, timestamp freshness and event-id deduplication.

**XXE (XML External Entity injection)** — An XML processor resolves external entities from untrusted input, exposing local files, causing SSRF or exhausting resources. Disable DTDs or external entity resolution.

## Z

**Zip Slip** — An archive entry whose name contains `../` or an absolute path, so extraction writes outside the destination directory. Validate every entry name with containment before extracting.

**Zod** — A TypeScript library used in this repository for validating runtime values at trust boundaries. Its schema can also produce a static TypeScript type.
