# 07 — Download authorization

## 1. The Problem

An invoice service stores files under sequential ids: `1001`, `1002`. A customer changes the id in the URL and reads another company's invoice. A presigned URL issued for one file lasts a year and is forwarded to a mailing list. Upload validation was careful; delivery had no checks at all.

## 2. The Concept

Every download is an access decision, just like every other resource access (Stage 06):

- Use opaque, unguessable ids. Sequential or original filenames enable enumeration.
- Check tenant first, then ownership or an explicit admin grant. Do not infer permission from "the caller is logged in".
- Do not reveal whether an id exists: deny uniformly with 404 for forbidden and missing.
- Private files need a handler that authorizes; public files are a separate, explicit decision.
- Presigned URLs grant temporary access to one object. Keep the lifetime short (minutes), bind the signature to the object and method, and treat a leaked URL as a short-lived exposure rather than a permanent link.

A cache key must also carry the tenant, or one user's authorized response is served to another (Stage 08).

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureDownload.ts`](../examples/vulnerable/src/insecureDownload.ts) returns true for any caller, accepts sequential ids and never expires a presigned URL.

## 4. Secure Solution

[`examples/secure/src/downloadAuth.ts`](../examples/secure/src/downloadAuth.ts):

- `mayDownload` enforces the tenant wall then ownership or an explicit admin role.
- `isOpaqueId` rejects sequential guesses.
- `presignedUrlValid` caps the lifetime at five minutes and rejects future or stale timestamps.

## 5. Verification

[`examples/secure/tests/downloadAuth.test.ts`](../examples/secure/tests/downloadAuth.test.ts) proves the owner and admin pass, another user and another tenant fail, guessable ids fail, and long-lived/future links fail. The vulnerable tests show all four weaknesses.

**Key takeaways:** opaque ids; tenant and ownership on every download; uniform denial; short-lived presigned URLs. Stage 06 explains the underlying authorization models.

Diagram: [07 — Download](../diagrams/07-download.md). Sources: [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html), [OWASP File Upload Cheat Sheet — User Permissions](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html#user-permissions).
