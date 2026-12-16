# Learning Path Solutions

Reference answers for exercises in [`learning-path/`](../../learning-path/README.md), organized by stage.

**Status:** Stages 00–12 solutions published with verified tests. Later stages are planned; a solution is added only after its lesson exists and has been reviewed.

## Current layout

```text
solutions/learning-path/
├── 00-security-orientation/
│   ├── README.md           # worked answers, reasoning, limitations
│   ├── src/                # corrected runnable code
│   └── tests/              # tests that verify the fix
├── 01-web-and-network-foundations/
│   ├── README.md
│   ├── src/
│   └── tests/
├── 02-typescript-node-security/
│   ├── README.md
│   ├── src/
│   ├── tests/
│   ├── package.json        # own pinned toolchain when needed
│   └── package-lock.json
├── 03-threat-modeling/
│   ├── README.md
│   ├── src/
│   └── tests/
├── 04-authentication/
│   ├── README.md
│   ├── src/
│   ├── tests/
│   ├── package.json
│   └── package-lock.json
├── 05-sessions-and-tokens/
│   ├── README.md
│   ├── src/
│   └── tests/
├── 06-authorization/
│   ├── README.md
│   ├── src/
│   └── tests/
├── 07-input-validation-and-injection/
│   ├── README.md
│   ├── src/
│   ├── tests/
│   ├── package.json        # own pinned toolchain (Zod)
│   └── package-lock.json
├── 08-browser-security/
│   ├── README.md
│   ├── src/
│   └── tests/
├── 09-rest-api-security/
│   ├── README.md
│   ├── src/
│   └── tests/
├── 10-database-security/
│   ├── README.md
│   ├── src/
│   └── tests/
├── 11-file-security/
│   ├── README.md
│   ├── src/
│   └── tests/
└── 12-network-and-ssrf-security/
    ├── README.md
    ├── src/
    └── tests/
```

Every solution contains the complete corrected code and its tests. Solutions 00, 01, 03, 05, 06 and 08–12 reuse their stage's Vitest binary because they need no extra runtime dependency. Solutions 02 and 07 (Zod) and 04 (bcryptjs) have their own pinned toolchains to avoid resolving a different dependency version from a surrounding directory. New stages follow whichever of these two shapes the exercise requires.

When adding a solution:

1. Link back to the exercise and lesson.
2. Explain why the fix addresses the root cause.
3. Include tests and record the actual run result.
4. List limitations and residual risk.
5. Keep all data fake and all services local.

## Navigation

- [Solutions index](../README.md)
- [Exercise template](../../docs/templates/exercise-template.md)
