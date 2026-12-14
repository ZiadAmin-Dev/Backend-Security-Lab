# Stage 11 — File Upload and File Processing Security

**Status:** Planned — no lessons are implemented yet.

## 1. Stage Overview

This stage teaches how to accept, store, inspect, transform, and serve user-provided files safely. It matters because filenames, types, and content are all untrusted. The stage relates to document uploads, image processing, archives, object storage, and authorized downloads. After completing it, the learner can design a workflow that does not trust client-supplied names or paths.

## 2. Prerequisites

- [Stage 06](../06-authorization/README.md) — download authorization.
- [Stage 07](../07-input-validation-and-injection/README.md) — validation and process safety.
- [Stage 09](../09-rest-api-security/README.md) — resource limits.

## 3. Learning Objectives

- Explain the risks of trusting client filenames, extensions, and `Content-Type`.
- Validate content with magic bytes and size limits, not only declared types.
- Prevent path and archive traversal with randomized storage names and safe boundaries.
- Handle archives, decompression bombs, and malicious file processing safely.
- Separate public and private storage and authorize every download.
- Configure `Content-Disposition` and `Content-Type` to reduce browser interpretation risk.
- Explain object storage, presigned URLs, and temporary file risks.
- Verify each control with local tests using synthetic files.

## 4. Topics and Subtopics

**Upload validation.** Extension and MIME checks are weak signals. Magic bytes inspect content. Size limits and complexity limits bound work. Filenames should never become storage paths. Randomized names prevent guessing and traversal.

**Storage and processing.** Public versus private storage, temporary file cleanup, archive extraction limits, zip bombs, image and PDF parser risks, and optional malware scanning. Processing untrusted files can compromise the parser, not just the storage layer.

**Delivery.** Download authorization, presigned URLs with short lifetimes, `Content-Disposition`, and correct `Content-Type` to avoid inline execution or MIME sniffing. Cached file responses need the same care as other sensitive caches.

## 5. Practical Backend Context

Use a local upload service with a private directory and a mocked object store. Provide document and image samples that are synthetic. Include an archive upload path and a download endpoint that checks ownership.

## 6. Practical Labs and Implementation Plan

- **Lab 1 — Unrestricted upload:** accept a client filename and type, then replace with content checks, size limits, and random storage names.
- **Lab 2 — Traversal and archives:** path traversal, archive traversal, and decompression bombs with extraction limits.
- **Lab 3 — Processing safety:** a mocked unsafe parser versus bounded processing with timeouts.
- **Lab 4 — Authorized delivery:** private storage, short-lived presigned URLs, safe headers, and ownership checks.
- **Design exercise:** decide which files need scanning and what remains residual risk.

## 7. Testing and Verification

Test mismatched extensions, oversized files, traversal names, archive bombs, forbidden downloads, and header behavior. Verify that stored names cannot be controlled by the client and that temp files are cleaned. Explain what scanning does and does not prove.

## 8. Common Mistakes and Misconceptions

- Trusting the browser's `Content-Type`.
- Using the original filename as a storage path.
- Serving uploads from a public directory without authorization.
- Ignoring archive expansion limits.
- Assuming antivirus scanning guarantees safety.
- Letting uploaded HTML execute in the application's origin.

## 9. References

- [OWASP File Upload Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html) — upload validation and storage.
- [OWASP ASVS 5.0.0](https://asvs.owasp.org/) — file handling requirements.
- [Node.js Security Best Practices](https://nodejs.org/en/learn/getting-started/security-best-practices) — process and file system safety.

## Navigation

- [Learning path](../README.md)
- [Curriculum Stage 11](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-11--file-upload-and-file-processing-security)
- [Progress](../../docs/progress/progress.md)
- [Stage specification template](../../docs/templates/stage-spec-template.md)
