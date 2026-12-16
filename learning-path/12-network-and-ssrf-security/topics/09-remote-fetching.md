# 09 — Remote fetching, XXE and TLS

## 1. The Problem

An invoice renderer follows URLs found in an uploaded HTML document. One `<img src="file:///etc/passwd">` embeds a local file into the PDF. An XML parser resolves an external entity and reads a private file into an API response. A converter fetches `http://169.254.169.254/` and returns cloud credentials. In each case, SSRF arrived through content rather than through a `url=` parameter.

## 2. The Concept

Any component that fetches something named inside untrusted content is an outbound-request engine:

- **Scheme allowlist everywhere.** External references get `https` only. `file:`, `gopher:`, `dict:`, `data:` and `phar:` are not web fetch schemes.
- **Address rules still apply.** Each discovered URL is resolved, classified and pinned just like a URL from the API — see [02 — Address policy](02-address-policy.md). A hostname allowlist for a renderer is often practical.
- **Disable XXE at the parser.** Set `resolveExternalEntities` and `loadExternalDtd` to false in the XML library. A regex that deletes `<!ENTITY` is not a fix.
- **Preserve TLS.** Keep certificate verification on and pass the original hostname as SNI and for verification. Connecting to a pinned IP is fine; verifying the certificate against that IP is not.
- **Isolate engines.** Run converters and renderers with no network beyond what they need, no local file access, explicit input and output formats, timeouts and resource limits. Stage 11 covers the file-processing side.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureRemoteFetch.ts`](../examples/vulnerable/src/insecureRemoteFetch.ts) enables external entities, follows any reference, allows the caller to disable certificate verification, and re-resolves by hostname instead of using the checked address.

## 4. Secure Solution

[`examples/secure/src/remoteFetch.ts`](../examples/secure/src/remoteFetch.ts):

- `externalRefAllowed` applies scheme, literal-host, DNS-address and freshness checks to every discovered URL.
- `xmlParserConfigSafe` requires both external-entity and external-DTD loading off.
- `urlsInContent` and `allContentRefsAllowed` model what a renderer would follow and check them all.
- `tlsConfigSafe` requires verification and the original hostname as SNI; `connectionPinned` reuses the address pin.

## 5. Verification

[`examples/secure/tests/remoteFetch.test.ts`](../examples/secure/tests/remoteFetch.test.ts) proves `file:`/`gopher:` and private addresses are refused, permissive parser configs fail, every URL in a document is checked, and TLS with verification off or an IP as SNI is rejected. The vulnerable tests show those paths open.

**Key takeaways:** content-controlled URLs are outbound requests; disable external entities at the parser; keep TLS verification tied to the hostname; pin the checked address. Stage 11 adds isolation and resource controls for the processing engine.

Diagram: [09 — Remote fetching](../diagrams/09-remote-fetch.md). Sources: [OWASP XML External Entity Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/XML_External_Entity_Prevention_Cheat_Sheet.html), [OWASP Server-Side Document and Media Rendering Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Document_and_Media_Rendering_Cheat_Sheet.html), [CWE-918](https://cwe.mitre.org/data/definitions/918.html).
