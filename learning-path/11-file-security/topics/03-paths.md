# 03 — Path and directory traversal

## 1. The Problem

A download handler joins the base directory with a name from the URL. A caller sends `../../etc/passwd`, and the server opens a file outside the upload directory. A developer adds `name.replace('../', '')`, which removes the first traversal and leaves the second. An absolute path discards the base entirely.

## 2. The Concept

Path traversal happens when user input influences a file system path (CWE-22). The reliable defence is to avoid user input in paths: use an id mapped server-side to a fixed path, or store content in object storage keyed by an id.

When a name really must become part of a path:

1. Decode fully once, then validate. A check on `%2e%2e%2f` before decoding is meaningless.
2. Resolve the full path against a fixed base, including symlinks where the platform allows.
3. Check that the result is still inside the base using path components. A string prefix check lets `/srv/uploads-old` pass for `/srv/uploads`.
4. Use the path you checked, not a rebuilt one.

Do not strip `../`. Filters miss backslashes, repeated sequences, encoded input, absolute paths and symlinks created after the check. Windows adds both separators, drive letters, UNC paths, reserved device names, trailing dots/spaces and NTFS alternate data streams.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecurePaths.ts`](../examples/vulnerable/src/insecurePaths.ts) removes one `../` then resolves, so `../../etc/passwd` escapes the base and `/etc/passwd` drops it.

## 4. Secure Solution

[`examples/secure/src/paths.ts`](../examples/secure/src/paths.ts):

- `containedPath` resolves and uses `path.relative` to check components.
- `hasWindowsTrap` names the Windows-specific hazards.
- `mappedPath` is the preferred design: an opaque id, a server-owned mapping.

## 5. Verification

[`examples/secure/tests/paths.test.ts`](../examples/secure/tests/paths.test.ts) uses the host platform's path rules, so it passes on POSIX and Windows, and proves traversal, absolute paths, Windows traps and id mapping. The vulnerable tests show the escape.

**Key takeaways:** ids over names; resolve then check containment; never strip traversal; know the platform's path rules. Archives apply the same rule to every entry — next note.

Diagram: [03 — Paths](../diagrams/03-paths.md). Sources: [OWASP Path Traversal Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Path_Traversal_Prevention_Cheat_Sheet.html), [CWE-22](https://cwe.mitre.org/data/definitions/22.html).
