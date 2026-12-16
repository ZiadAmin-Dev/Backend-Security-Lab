# 04 — Archive extraction

## 1. The Problem

An upload service extracts ZIP files. One entry is named `../../app/config.yml`, so extraction overwrites the application config — Zip Slip. Another archive is 40 KB compressed and expands to 40 GB, filling the disk. A third uses a symlink entry so later files are written through it.

## 2. The Concept

Archive entry names are filenames chosen by whoever built the archive, so they deserve the same containment check as any other untrusted path:

- Validate **every** entry name before writing, and reject the whole archive if any entry fails. Absolute paths and traversal must be refused.
- Reject or skip symbolic and hard link entries unless the application truly needs them.
- Use the extraction library's safe mode where one exists.
- Bound the work: entry count, total uncompressed size and the expansion ratio (uncompressed / compressed). A small input with a huge ratio is the classic decompression bomb.
- Apply size limits *after* decompression, not just to the uploaded archive.

ZIP files are often not needed at all. If business needs them, keep the scope narrow and the limits tight.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureArchive.ts`](../examples/vulnerable/src/insecureArchive.ts) extracts every name verbatim, accepts link entries and applies no limits.

## 4. Secure Solution

[`examples/secure/src/archives.ts`](../examples/secure/src/archives.ts):

- `safeEntryName` reuses resolved-path containment and rejects traversal, absolute and backslash forms.
- `safeToExtract` refuses link entries.
- `withinDecompressionLimits` checks count, total bytes and ratio before work starts.

## 5. Verification

[`examples/secure/tests/archives.test.ts`](../examples/secure/tests/archives.test.ts) proves Zip Slip names, link entries and bombs are refused while a bounded archive passes. The vulnerable tests show all three accepted.

**Key takeaways:** validate every entry; refuse links; bound count, total size and ratio; nothing is written to disk in this lab. Stage 07 covered the general rule that data must not become instructions.

Diagram: [04 — Archives](../diagrams/04-archives.md). Sources: [OWASP Path Traversal Prevention — Archive Extraction](https://cheatsheetseries.owasp.org/cheatsheets/Path_Traversal_Prevention_Cheat_Sheet.html#archive-extraction), [OWASP File Upload Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html).
