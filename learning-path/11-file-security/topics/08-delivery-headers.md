# 08 — Delivery headers

## 1. The Problem

A user uploads `note.html` and the server stores it as `text/html` with `Content-Disposition: inline`. Another user opens the link; the HTML runs as a page on the application's origin and can read its cookies. Worse, the download filename comes from the request, so a CRLF in it adds headers of the attacker's choosing.

## 2. The Concept

A file's delivery headers decide whether it becomes executable content in your origin:

- **Content-Type** must come from the inspected type and a fixed mapping, never from the client. If the type cannot be verified, do not serve the file.
- **`Content-Disposition: attachment`** tells the browser to save rather than render. This is the main control for user-uploaded HTML and SVG.
- The **filename** in that header must be sanitised: strip CR/LF, control characters, quotes and path separators, and bound its length. Browsers may transform names, but you should not rely on that.
- **`X-Content-Type-Options: nosniff`** stops the browser from reinterpreting the declared type.
- **Cache-Control** for private files should be `private, no-store`; a cached authorized response is another copy of the data (Stage 08).

A PDF may be safe to download but still contain active content when opened — delivery headers do not disarm it (note 02).

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureHeaders.ts`](../examples/vulnerable/src/insecureHeaders.ts) copies the declared type into `Content-Type`, uses `inline`, and puts the raw filename in the disposition header.

## 4. Secure Solution

[`examples/secure/src/headers.ts`](../examples/secure/src/headers.ts):

- `mimeFor` maps detected types to a fixed allowlist and returns null otherwise.
- `safeDownloadName` removes dangerous characters and bounds length.
- `deliveryHeaders` sets attachment, nosniff, the correct type and cache policy, and throws for unverifiable types.

## 5. Verification

[`examples/secure/tests/headers.test.ts`](../examples/secure/tests/headers.test.ts) proves attachment delivery, verified types, refusal of unknown types and sanitised filenames. The vulnerable tests show inline HTML and CRLF injection.

**Key takeaways:** type from inspection; attachment for uploads; sanitise the header filename; nosniff; no-store for private files. Stage 08 covered browser-side controls generally.

Diagram: [08 — Headers](../diagrams/08-headers.md). Sources: [MDN Content-Disposition](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Disposition) (last modified 12 Oct 2026), [OWASP File Upload Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html).
