# References — Stage 11

Sources actually consulted for this lesson. The `web-search` skill CLI is not on PATH in this environment (`websearch` was not recognized), so pages were read directly with `webfetch`. Earlier stages recorded the same constraint.

- [OWASP File Upload Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html) — allowed extensions, bypasses (double extensions, NUL, case, NTFS streams), Content-Type limits, magic bytes, filename safety, storage location, permissions, limits, antivirus and CDR. Current page.
- [OWASP Path Traversal Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Path_Traversal_Prevention_Cheat_Sheet.html) — ids over paths, decode once, resolve then contain, `path.relative` in Node, symlink TOCTOU, archive extraction/Zip Slip, Windows path traps. Current page.
- [OWASP Server-Side Document and Media Rendering Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Document_and_Media_Rendering_Cheat_Sheet.html) — network isolation, block `file:`, fresh sandboxes, timeouts and resource limits, explicit formats, engine-specific notes. Current page.
- [MDN Content-Disposition](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Disposition) — `inline` versus `attachment`, filename and `filename*`, browser transformations. Page last modified 12 Oct 2026.
- [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) — per-request authorization used for downloads.
- [OWASP ASVS 5.0.0](https://asvs.owasp.org/) — file handling requirements. No specific requirement identifier is quoted because the 5.0.0 numbering was not re-verified for this lesson.
- [CWE-22](https://cwe.mitre.org/data/definitions/22.html), [CWE-434](https://cwe.mitre.org/data/definitions/434.html) — traversal and unrestricted upload weakness definitions.

## Tooling note

The stage pins the same dev toolchain as Stages 06–10: TypeScript, Vitest and Node types only (ADR-0005). The worked solution has no runtime dependency and reuses the stage's Vitest binary. `npm audit` reports dev-only advisories in Vitest 3.2.7 whose fix is a major upgrade; that is a repository-wide toolchain decision and was not applied. The advisories affect the test runner, not the lab examples.

## Local sources

- [Curriculum Stage 11](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-11--file-upload-and-file-processing-security)
- [Security lab rules](../../docs/overview/security-lab-rules.md)
- [Stage 07](../07-input-validation-and-injection/README.md) for validation boundaries
