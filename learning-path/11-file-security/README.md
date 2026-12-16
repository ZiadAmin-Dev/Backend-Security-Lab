# Stage 11 — File Upload and File Processing Security

**Status:** Published — tests run; learner completion not recorded.
**Goal:** Safely accept, store, inspect, transform and serve user-provided files.
**Prerequisites:** [Stage 06](../06-authorization/README.md), [Stage 07](../07-input-validation-and-injection/README.md), [Stage 09](../09-rest-api-security/README.md).
**Estimated time:** 180–210 minutes.

## Secure versus insecure — the core idea

We build **two versions of every important decision** in this stage. That is not because one file is "good" and the other "bad" — it is because a security theory only becomes real when you can point at the exact line that breaks it and the exact line that fixes it. The insecure file shows the root cause in isolation; the secure file shows the mitigation with its assumptions exposed.

The theory behind every pair is the same:

1. **Find the boundary.** Filename, declared type, bytes, archive entry, storage path, download id, response header — each is a claim, not a fact.
2. **Name the root cause, not the symptom.** "Config was overwritten" is a symptom. "An archive entry was extracted without containment" is the root cause.
3. **State attacker capability.** Change an extension, spoof a type, traverse a path, plant a symlink, expand a bomb, fetch another user's file, serve HTML inline.
4. **Explain the mitigation mechanism.** Allowlists, magic bytes, resolved-path containment, bounded extraction, process sandboxes, private storage, download authorization and attachment headers — and *why* each breaks the attack.
5. **Admit the limits.** No real files, parsers or scanners run. A scanner's clean result is one signal, not a certificate.
6. **Show the proof.** The test that fails on the insecure version and passes on the secure one.

| Topic | Insecure file | Secure file | Root cause in one line | Topic note |
|---|---|---|---|---|
| Upload boundary | `insecureUpload.ts` | `uploadBoundary.ts` | Client name and type trusted as facts | [01 — Upload boundary](topics/01-upload-boundary.md) |
| Content inspection | `insecureContent.ts` | `contentInspection.ts` | Header treated as proof of contents | [02 — Content](topics/02-content-inspection.md) |
| Paths | `insecurePaths.ts` | `paths.ts` | Stripping `../` used as containment | [03 — Paths](topics/03-paths.md) |
| Archives | `insecureArchive.ts` | `archives.ts` | Entries extracted without limits or containment | [04 — Archives](topics/04-archives.md) |
| Processing | `insecureProcessing.ts` | `processing.ts` | Converter allowed network, files and unbounded work | [05 — Processing](topics/05-processing.md) |
| Storage and temp | `insecureStorage.ts` | `storage.ts` | Public writable webroot, no temp cleanup | [06 — Storage](topics/06-storage-and-temp.md) |
| Download authorization | `insecureDownload.ts` | `downloadAuth.ts` | Any caller can fetch any guessable id | [07 — Download](topics/07-download-authorization.md) |
| Delivery headers | `insecureHeaders.ts` | `headers.ts` | Declared type and raw name reach response headers | [08 — Headers](topics/08-delivery-headers.md) |
| Scanning | `insecureScanning.ts` | `scanning.ts` | Any result treated as clean | [09 — Scanning](topics/09-scanning.md) |

Read the stage README for the map and the shared theory; open a topic note when you want the full explanation of one pair. This two-layer shape is recorded in [ADR-0010](../../docs/design-decisions/ADR-0010-two-layer-stage-documentation.md).

## 1. Stage Overview

This stage teaches that a file is untrusted at every hop: on arrival, in inspection, in storage, in processing and at delivery. After it, the learner can design a workflow that does not trust client-supplied names, paths, extensions or MIME types.

## 2. Prerequisites

Stage 06 for access control on downloads, Stage 07 for input validation and process safety, Stage 09 for resource limits. No file-specific knowledge is assumed.

## 3. Learning Objectives

- Explain why the browser's `Content-Type` and the original filename are claims, not facts.
- Validate content with magic bytes, re-encode images and inspect PDF active content.
- Prevent path and archive traversal with contained paths and random storage names.
- Bound archive extraction, processing time, memory and formats.
- Separate private storage from public access; clean temporary files.
- Authorize every download and issue short-lived presigned URLs.
- Set `Content-Disposition`, verified `Content-Type` and `nosniff` correctly.
- Explain what antivirus scanning does and does not prove.

## 4. Topics and Subtopics

Nine topic notes carry the depth: [upload boundary](topics/01-upload-boundary.md), [content](topics/02-content-inspection.md), [paths](topics/03-paths.md), [archives](topics/04-archives.md), [processing](topics/05-processing.md), [storage](topics/06-storage-and-temp.md), [download](topics/07-download-authorization.md), [headers](topics/08-delivery-headers.md), [scanning](topics/09-scanning.md). Each explains the concept, why it matters, the failure mode, the mechanism, attacker impact, mitigation and limits.

## 5. Practical Backend Context

Nine focused secure modules and nine vulnerable modules, all in memory with synthetic byte arrays, names and archive entries. No real file, object store, archive library, AV engine or renderer is used. Path tests use the host platform's rules, so they pass on POSIX and Windows. Diagrams are split into an [index](diagrams/README.md) and nine focused flows.

## 6. Practical Labs and Implementation Plan

Labs 1–4 map to the stage README's plan: unrestricted upload, traversal and archives, processing safety, and authorized delivery. The remaining modules cover content inspection, storage and scanning. Each has a vulnerable example, a secure implementation and negative tests. The design exercise asks which files need scanning and what risk remains. Do not create real files or run real converters here.

## 7. Testing and Verification

Run `npm install`, `npm test`, `npm run typecheck`. The 46 tests across 18 files prove filename and type checks, magic-byte detection, path containment, archive limits, processor configuration, private storage, download authorization and safe headers. They explicitly do not prove a parser's behaviour or a scanner's detection rate.

## 8. Common Mistakes and Misconceptions

Trusting the browser's `Content-Type`; using the original filename as a path; serving uploads from a public directory; stripping `../` instead of containing the path; ignoring archive expansion limits; assuming a scanner guarantees safety; serving uploaded HTML inline in the application's origin.

## 9. References

[OWASP File Upload Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html), [Path Traversal Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Path_Traversal_Prevention_Cheat_Sheet.html), [Server-Side Document and Media Rendering](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Document_and_Media_Rendering_Cheat_Sheet.html), [MDN Content-Disposition](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Disposition), [OWASP ASVS 5.0.0](https://asvs.owasp.org/) and the [stage references](references.md).

## Lesson

### 1. Motivation and problem

A crafted filename overwrites config. A PDF with JavaScript is served to another user. A 40 KB archive fills the disk. A sequential id exposes every invoice. Each file passed an extension or type check; the checks were answering the wrong questions.

### 2. Mental model

A file travels through several boundaries. Each one can only decide what it knows: the upload boundary knows names and sizes; inspection knows bytes; storage knows paths and permissions; processing knows formats and resource budgets; delivery knows the caller and the response context. No single check covers them all.

### 3. Technical explanation

Allowlist extensions and generate storage names server-side. Inspect magic bytes and re-encode or disarm content. Resolve paths and check containment; apply the same rule to every archive entry. Run converters in fresh sandboxes with no network, explicit formats and resource caps. Store privately outside the webroot and clean temp files. Authorize each download, use opaque ids and short-lived links. Deliver as an attachment with a verified type and `nosniff`. Treat scanning as one layer.

### 4. Practical backend example

Secure modules: [uploadBoundary.ts](examples/secure/src/uploadBoundary.ts), [contentInspection.ts](examples/secure/src/contentInspection.ts), [paths.ts](examples/secure/src/paths.ts), [archives.ts](examples/secure/src/archives.ts), [processing.ts](examples/secure/src/processing.ts), [storage.ts](examples/secure/src/storage.ts), [downloadAuth.ts](examples/secure/src/downloadAuth.ts), [headers.ts](examples/secure/src/headers.ts), [scanning.ts](examples/secure/src/scanning.ts). Vulnerable comparisons are in `examples/vulnerable/src/`.

### 5. Vulnerable versus secure implementation

See the comparison table above and the nine topic notes. Every difference is backed by a test that fails on the insecure version.

### 6. Testing and verification

46 tests pass across 18 files. The worked solution adds 5 tests. They prove modelled decisions, not real parser or scanner behaviour.

### 7. Trade-offs and real-world context

Re-encoding changes files and costs CPU but removes metadata. Sandboxes need operational work. Disarming documents can break legitimate active content. Private storage needs an authorized handler. Scanners need signature updates and still miss unknowns. Each trade-off is a risk decision, not a universal rule.

### 8. Common mistakes

Trusting the declared type; original names as paths; no archive limits; permissive converters; public writable upload directories; no download check; inline delivery; treating a clean scan as proof.

### 9. Exercises and challenges

See [exercises/README.md](exercises/README.md) and the [worked solutions](../../solutions/learning-path/README.md).

### 10. Knowledge check

1. Why is `photo.jpg.php` not a valid PNG upload?
2. Why does stripping `../` fail as a containment control?
3. What does a clean antivirus result not prove?
4. Why should an uploaded HTML file be delivered as an attachment?
5. What do these tests prove, and what do they not prove?

### 11. Cleanup

No files, servers or temp directories are created. Remove experiment scripts and local `.env` files; never commit real documents or personal files.

### 12. Completion

Implemented and tested. Record learner completion in [progress.md](../../docs/progress/progress.md).

## Navigation

- [Learning path](../README.md)
- [Previous stage: Stage 10](../10-database-security/README.md)
- [Next stage: Stage 12](../12-network-and-ssrf-security/README.md)
- [Topic notes index](topics/README.md)
- [Diagram index](diagrams/README.md)
- [Curriculum Stage 11](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-11--file-upload-and-file-processing-security)
- [Stage specification template](../../docs/templates/stage-spec-template.md)
- [Progress](../../docs/progress/progress.md)
