# 01 — The upload boundary

## 1. The Problem

A profile page accepts any file. The browser says `Content-Type: image/png`, so the server believes it; the original filename `../../app/config.yml` is used as the storage path. One request writes outside the upload directory and another stores HTML that the browser later renders as part of the application.

Everything the caller says about a file is a claim: name, extension, declared type, size.

## 2. The Concept

The upload boundary decides what is allowed into the system at all:

- **Allowed extensions** come from business needs, not from a generic list. Check the *final* extension after decoding: `photo.jpg.php` ends in `php`.
- **Content-Type is user-supplied.** It is fine for a quick "you probably meant PNG" check, never as a security decision, and it is trivially spoofed.
- **Filenames are dangerous.** Reject NUL, separators, colons, control characters, leading dots, trailing dots or spaces, and Windows device names (`NUL.txt`). Windows alternate data streams (`file.txt::$DATA`) make a name mean something different on disk.
- **Size limits** apply before parsing. If the file will be extracted or processed, the limit must also hold *after* decompression.
- **Random storage names** remove the caller's control over paths and prevent guessing, overwrites and NTFS 8.3 short-name tricks.
- Only authenticated, authorized users should upload. Protect the endpoint against CSRF too.

These are the first pass. Content inspection and processing controls come next.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureUpload.ts`](../examples/vulnerable/src/insecureUpload.ts) writes `${upload.filename}` under the base directory and serves it as `${upload.declaredType}` with no size check.

## 4. Secure Solution

[`examples/secure/src/uploadBoundary.ts`](../examples/secure/src/uploadBoundary.ts):

- `extensionOf` and `isSafeFilename` enforce the allowlist and character rules.
- `storageNameFor` uses `randomUUID()` plus the checked extension. The caller cannot choose the name.
- `withinSizeLimit` bounds bytes; `declaredTypeMatches` is explicitly a weak signal.

## 5. Verification

[`examples/secure/tests/uploadBoundary.test.ts`](../examples/secure/tests/uploadBoundary.test.ts) proves double extensions, traversal, NUL, colons, device names and oversized uploads are refused, and that two uploads of the same name get different storage ids. The vulnerable tests show the original name and type flowing through.

**Key takeaways:** allowlist business-needed extensions; reject client path text; generate names server-side; cap size; never treat declared type as proof. Stage 07 covers input validation generally.

Diagram: [01 — Upload boundary](../diagrams/01-upload.md). Sources: [OWASP File Upload Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html), [CWE-434](https://cwe.mitre.org/data/definitions/434.html).
