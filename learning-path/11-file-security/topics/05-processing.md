# 05 — Safe file processing

## 1. The Problem

A converter turns an uploaded image into a thumbnail. The engine follows URLs in the file, reads `file:` paths and detects a PostScript playlist instead of an image. One crafted input reads an internal service; another runs a converter delegate with shell semantics. The `Content-Type` check on upload did nothing about any of this.

## 2. The Concept

Image, PDF, office and video engines are full interpreters. OWASP's rendering guidance recommends controls around the process, because engine flags have been bypassed repeatedly:

- **No network by default**, or an allowlist enforced by the network, not a URL check in the application. Block private, loopback and link-local ranges for IPv4 and IPv6.
- **Block `file:` and other schemes**; do not open untrusted documents from local paths.
- **A fresh sandbox per job**: non-root, read-only filesystem except a scratch directory, no credentials, destroyed afterwards.
- **Timeouts and resource limits** for wall clock, CPU, memory, processes and output size. Kill the whole process tree. Input size alone is not a bound — small documents can declare huge dimensions.
- **Explicit format**: tell the engine what to expect instead of letting it sniff. FFmpeg can treat an `mp4` as a playlist; ImageMagick hands PDFs to Ghostscript.
- **Keep engines current** and replace unmaintained ones.

Antivirus scanning is an additional layer, not a substitute for any of this.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureProcessing.ts`](../examples/vulnerable/src/insecureProcessing.ts) enables network, local files, ten-minute timeouts, eight gigabytes of memory, all formats and no isolation.

## 4. Secure Solution

[`examples/secure/src/processing.ts`](../examples/secure/src/processing.ts):

- `processorIsSafe` requires no network or file scheme, isolation, an explicit format, a short timeout and a modest memory cap.
- `withinResourceBudget` checks elapsed time and memory.
- `formatAllowed` checks the allowlist; `scanRequired` records that document types need scanning.

## 5. Verification

[`examples/secure/tests/processing.test.ts`](../examples/secure/tests/processing.test.ts) removes each control in turn and proves the config is then unsafe, and checks budgets and format decisions. The vulnerable test shows the permissive config accepted. No real engine is invoked.

**Key takeaways:** the security boundary is around the process; no network or file schemes; fresh sandbox; time and resource limits; explicit formats. Stage 12 covers SSRF generally.

Diagram: [05 — Processing](../diagrams/05-processing.md). Sources: [OWASP Server-Side Document and Media Rendering Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Document_and_Media_Rendering_Cheat_Sheet.html), [ImageMagick security policy](https://imagemagick.org/security-policy/).
