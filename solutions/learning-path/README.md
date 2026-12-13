# Learning Path Solutions

Reference answers for exercises in [`learning-path/`](../../learning-path/README.md), organized by stage.

**Status:** Stage 00, Stage 01, and Stage 02 solutions published with verified tests. Later stages are planned; a solution is added only after its lesson exists and has been reviewed.

## Current layout

```text
solutions/learning-path/
├── 00-security-orientation/
│   └── README.md           # worked answers, reasoning, limitations
├── 01-web-and-network-foundations/
│   └── README.md
└── 02-typescript-node-security/
    ├── README.md
    ├── src/                # corrected runnable code
    ├── tests/              # tests that verify the fix
    ├── package.json        # own pinned toolchain when needed
    └── package-lock.json
```

Solutions 00 and 01 are pure documentation and reuse their stage's Vitest binary. Solution 02 needs Zod, so it has its own pinned toolchain to avoid resolving a different version from a surrounding directory. New stages follow whichever of these two shapes the exercise requires.

When adding a solution:

1. Link back to the exercise and lesson.
2. Explain why the fix addresses the root cause.
3. Include tests and record the actual run result.
4. List limitations and residual risk.
5. Keep all data fake and all services local.

## Navigation

- [Solutions index](../README.md)
- [Exercise template](../../docs/templates/exercise-template.md)
