# Vulnerable file security examples

> **Warning: Intentionally Vulnerable Training Code**
>
> These modules contain deliberate weaknesses. Run them only in the local lab. Do not deploy them, use real credentials, or connect them to real systems.

The examples are split by topic, not packed into one file:

- `insecureUpload.ts` — client filename as path, declared type as truth, no size cap
- `insecureContent.ts` — two-byte PDF check, active content invisible
- `insecurePaths.ts` — strip one traversal, absolute input drops the base
- `insecureArchive.ts` — Zip Slip entries, link entries, no limits
- `insecureProcessing.ts` — network, local files, long timeouts, all formats, no isolation
- `insecureStorage.ts` — public writable executable webroot, no temp cleanup
- `insecureDownload.ts` — sequential ids, no ownership check, never-expiring links
- `insecureHeaders.ts` — inline HTML from the declared type, CRLF in the filename
- `insecureScanning.ts` — any result counts as clean

Each test documents one failure. The matching secure modules are in `examples/secure/src/`. No real files are created in the lab.

Run from `learning-path/11-file-security/`:

```sh
npm install
npm test
```
