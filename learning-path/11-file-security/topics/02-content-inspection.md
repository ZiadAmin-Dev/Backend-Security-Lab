# 02 — Content inspection

## 1. The Problem

An attacker uploads `invoice.pdf` whose first bytes are `%PDF-1.7`. The extension check passes, the signature check passes, and another user downloads a PDF containing a JavaScript action or an embedded file. The header described the container; it said nothing about the contents.

## 2. The Concept

**Magic bytes** inspect the actual file signature. A PNG starts with an eight-byte signature, JPEG with `FF D8 FF`, PDF with `%PDF-`. This is stronger than the declared type but still only one layer: polyglots exist, and a valid signature says nothing about active content.

- Compare the detected type with the declared type as a convenience check; fail closed when detection is unknown.
- **Images**: decode and re-encode to an allowed format, dropping metadata. Rewriting is not a guarantee — the image library itself handles untrusted input, so use an up-to-date one with restricted formats, resource limits and a sandbox.
- **PDF**: the format allows JavaScript actions, launch actions and embedded files. Extension and signature checks cannot see them; content disarm and reconstruct (CDR) removes them before anyone opens the file.
- **Office documents** can contain macros and external links; validate with a maintained library or disarm.
- **Unknown or suspicious** content goes to quarantine, not to a user's browser.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureContent.ts`](../examples/vulnerable/src/insecureContent.ts) checks only `%P` in the first two bytes and always reports no active content.

## 4. Secure Solution

[`examples/secure/src/contentInspection.ts`](../examples/secure/src/contentInspection.ts):

- `detectType` compares full signatures and returns null for unknown bytes.
- `matchedDeclaredType` fails closed.
- `reencodeMarker` models decode-and-re-encode with metadata removal.
- `pdfHasActiveContent` looks for JavaScript, launch, embedded-file and additional-action markers.
- `quarantine` returns a hold decision rather than serving the file.

## 5. Verification

[`examples/secure/tests/contentInspection.test.ts`](../examples/secure/tests/contentInspection.test.ts) checks signature detection, mismatch refusal, active-content detection and quarantine. The vulnerable tests show the two-byte check accepting garbage and active content being invisible.

**Key takeaways:** inspect bytes; fail closed on unknown types; re-encode images; disarm documents; quarantine suspicious files. Processing safety is the next note.

Diagram: [02 — Content](../diagrams/02-content.md). Sources: [OWASP File Upload Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html), [OWASP Server-Side Document and Media Rendering](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Document_and_Media_Rendering_Cheat_Sheet.html).
