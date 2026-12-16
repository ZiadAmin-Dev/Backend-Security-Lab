# Solutions — Stage 11

Complete worked answers for the [Stage 11 exercises](../../../learning-path/11-file-security/exercises/README.md).

## Beginner — Recognize the issue

In `insecureUpload.ts`, the client's filename becomes a path:

```ts
return `write to /srv/uploads/${upload.filename} as ${upload.declaredType}`;
```

A name like `../../app/config.yml` writes outside the directory, and the declared `text/html` decides how the file is served. Neither the path nor the type is a fact the server established.

## Intermediate — Fix and verify

Full implementation: [`examples/secure/src/paths.ts`](../../../learning-path/11-file-security/examples/secure/src/paths.ts)
Full tests: [`examples/secure/tests/paths.test.ts`](../../../learning-path/11-file-security/examples/secure/tests/paths.test.ts)

Core of the fix:

```ts
const root = path.resolve(base);
const target = path.resolve(root, userPath);
const relative = path.relative(root, target);
if (relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
  throw new Error('Path escapes base directory');
}
return target; // the same resolved value, not a new path
```

The tests prove traversal and absolute inputs are refused, Windows traps are named, and the preferred design maps an opaque id to a server-owned path. They use the host platform's path rules, so they pass on both POSIX and Windows.

## Challenge — Repair the upload service

### Findings

| # | Finding | Root cause | Fix |
|---:|---|---|---|
| 1 | Client filename becomes a path | Trusted untrusted name | Reject traversal, generate a random storage name |
| 2 | Declared type decides delivery | Client header trusted | Magic bytes and a fixed MIME map |
| 3 | No size limit | Unbounded upload | Byte cap before parsing |
| 4 | Active PDF content served | Signature treated as a verdict | Inspect and disarm, quarantine otherwise |
| 5 | Anyone downloads any file | No ownership check | Tenant and ownership gate on every download |
| 6 | Inline HTML in the app origin | `Content-Disposition: inline` | `attachment`, correct type, `nosniff` |

Finding 1 and 6 matter most: together they let an attacker put active content in your origin and read it with the application's cookies.

### Complete corrected implementation

File: [`src/secureUploadService.ts`](src/secureUploadService.ts)

```ts
const detected = detect(request.bytes);
if (detected === null) return { status: 400 };
if (request.declaredType !== MIME[detected]) return { status: 415 };
return { status: 200, storageId: randomUUID(), detectedType: detected };
```

No client text reaches a path or a storage key. Downloads re-check tenant and ownership, reject guessable ids, and use attachment headers with a type derived from the inspected format.

### Tests that verify the fix

File: [`tests/secureUploadService.test.ts`](tests/secureUploadService.test.ts)

```ts
it('refuses hostile names, sizes and declared types', () => {
  expect(acceptUpload(request({ filename: '../../etc/passwd.png' })).status).toBe(400);
  expect(acceptUpload(request({ filename: 'photo.jpg.php' })).status).toBe(400);
  expect(acceptUpload(request({ bytes: new Uint8Array(1_000_001) })).status).toBe(413);
  expect(acceptUpload(request({ declaredType: 'text/html' })).status).toBe(415);
});
```

The remaining tests cover genuine images, signature mismatches, cross-user and cross-tenant downloads, and safe delivery headers.

### Verification actually performed

```sh
cd solutions/learning-path/11-file-security
../../../learning-path/11-file-security/node_modules/.bin/vitest.cmd run
```

Result: **1 test file passed, 5 tests passed** with Vitest 3.2.7. The stage suite was run separately: **18 files, 46 tests passed**, and `tsc --noEmit` produced no errors.

### Limitations and residual risk

No real files, object store, archive library, AV engine or document renderer is involved. Magic-byte arrays are synthetic and only model the first bytes. Real deployments need a maintained sanitizer or CDR for documents, an isolated converter with no network, fresh sandboxes, resource limits, temp-file cleanup, and a scanning policy whose "clean" result is understood as one signal. An HTML file must never be served from the application's origin just because it was uploaded there.

## Safety note

All names, bytes, ids and tenants are fake. Never upload real personal files or documents into this lab.
