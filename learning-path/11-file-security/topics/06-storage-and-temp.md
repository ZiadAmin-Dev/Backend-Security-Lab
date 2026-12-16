# 06 — Storage location and temporary files

## 1. The Problem

Uploads land in a directory the web server serves, under their original names, with write and execute permissions. A leftover temp file from a failed processing job is later picked up by a batch scanner and executed. The storage choice turned a validated upload into a remotely reachable file.

## 2. The Concept

File storage is a boundary and a permission decision:

- Best: a different host or object storage, with a separate credential. Next best: outside the webroot. If files must be inside it, give them write-only permissions and a controlled handler for reads.
- Do not allow per-directory configuration overrides (`.htaccess`, `web.config`) in an upload directory — they can remap a harmless extension to an executable handler.
- Least file permissions: only the needed users can read; no execute unless a reviewed scan has happened.
- A public handler maps an opaque id to a file; it never accepts a path.
- Object storage keys come from validated ids, not client paths.
- Temporary files are tracked and removed on success, denial and error. Leftovers are a storage leak and a risk for any process that later scans the directory.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureStorage.ts`](../examples/vulnerable/src/insecureStorage.ts) stores in the public webroot, world-writable and executable, and treats an empty cleanup list as success.

## 4. Secure Solution

[`examples/secure/src/storage.ts`](../examples/secure/src/storage.ts):

- `storageIsSafe` requires outside-webroot, non-public, non-writable, non-executable storage keyed by id.
- `tempFilesCleaned` requires every created temp path to appear in the cleanup list.
- `objectKey` validates tenant and id and returns a key, never a path.

## 5. Verification

[`examples/secure/tests/storage.test.ts`](../examples/secure/tests/storage.test.ts) flips each policy bit and proves the decision changes, checks partial cleanup fails and confirms invalid keys are refused. The vulnerable tests show the public setup and missing cleanup.

**Key takeaways:** store away from the webroot; least permissions; no client paths; clean temp files on every path; keys not paths. Stage 10 covered database-side access control; this is the file-system equivalent.

Diagram: [06 — Storage](../diagrams/06-storage.md). Sources: [OWASP File Upload Cheat Sheet — File Storage Location](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html#file-storage-location), [OWASP ASVS 5.0.0](https://asvs.owasp.org/).
