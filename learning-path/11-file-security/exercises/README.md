# Exercises — Stage 11

All exercises are local, use synthetic files, and contact no external service.

## Beginner — Recognize the issue

**Task:** In `../examples/vulnerable/src/insecureUpload.ts`, find why `../../app/config.yml` escapes the upload directory. Then explain why the browser's `Content-Type` cannot be trusted to decide how a file is served.

**Expected behavior:** You can name the missing path containment and the client-controlled type as two separate flaws.

**Acceptance criteria:**

- [ ] You explain why stripping `../` is not containment.
- [ ] You explain why magic bytes are stronger than a declared type but still one layer.

## Intermediate — Fix and verify

**Task:** Write a bounded archive extractor model: reject any entry whose resolved path escapes the base, refuse link entries, and enforce limits on entry count, total uncompressed size and expansion ratio before extraction. Add tests for Zip Slip, a symlink entry and a bomb.

**Expected behavior:** One hostile entry rejects the whole archive; a bounded archive passes.

**Acceptance criteria:**

- [ ] Entry names are checked with resolved-path containment.
- [ ] Count, total size and ratio are all enforced.
- [ ] `npm test` and `npm run typecheck` pass.

**Hint 1:** Compare with `../examples/secure/src/archives.ts` only after trying your own version.
**Hint 2:** Check the whole archive before extracting anything.

## Challenge — Repair the upload service

**Task:** A service accepts any filename and type, stores uploads in the public webroot under their original names, extracts archives without limits, serves files inline, and lets any user fetch any id. Identify the findings, rank them, then write a corrected service with tests. It must:

- allowlist extensions and generate a random storage name;
- cap size and inspect magic bytes before deciding the type;
- refuse traversal, active PDF content, link entries and bombs;
- store privately outside the webroot and clean temp files;
- check tenant and ownership on every download;
- deliver as an attachment with a verified MIME type and `nosniff`.

**Acceptance criteria:**

- [ ] No client text reaches a storage path or a storage key.
- [ ] Mismatched types, oversized files and traversal names are refused.
- [ ] Forbidden and missing downloads return the same response.
- [ ] Headers force download with a verified type.
- [ ] Tests cover every bullet and `npm test` passes.

**Hint 1:** Upload validation and download authorization are different controls — you need both.
**Hint 2:** A clean scan proves nothing about your parser; keep the processing controls.

## Solutions

Complete worked answers with code and tests are in [`solutions/learning-path/11-file-security/README.md`](../../../solutions/learning-path/11-file-security/README.md).
