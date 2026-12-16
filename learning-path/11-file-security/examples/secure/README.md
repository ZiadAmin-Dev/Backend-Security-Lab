# Secure file security examples

Nine focused modules map to the Stage 11 roadmap topics:

| Module | Topics |
|---|---|
| `uploadBoundary.ts` | Allowed extensions, filename safety, size limits, random storage names |
| `contentInspection.ts` | Magic bytes, declared-type mismatch, image re-encoding, PDF active content, quarantine |
| `paths.ts` | Resolved-path containment, Windows traps, opaque id mapping |
| `archives.ts` | Zip Slip entry validation, link entries, count/size/ratio limits |
| `processing.ts` | Sandbox, no network or file schemes, explicit format, time and resource caps |
| `storage.ts` | Private storage outside webroot, permissions, temp cleanup, object keys |
| `downloadAuth.ts` | Ownership and tenant checks, opaque ids, short-lived presigned URLs |
| `headers.ts` | Content-Disposition attachment, safe filenames, verified MIME, nosniff, caching |
| `scanning.ts` | Engine identity, signature freshness, quarantine, residual risk |

Comments are written conversationally to explain *why* each decision matters. All files are synthetic byte arrays and model entries: no real file, object store, archive library, AV engine or renderer is used.

Run from `learning-path/11-file-security/`:

```sh
npm install
npm test
npm run typecheck
```

## Limits

These tests prove decisions, not a specific parser's behaviour or a scanner's detection rate. The path tests use the host platform's rules, so they pass on POSIX and Windows. Real deployments need maintained libraries, isolated converters, resource limits and cleanup drills.
