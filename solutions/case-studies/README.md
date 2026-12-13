# Case Study Solutions

Reference answers and review artifacts for the systems in [`case-studies/`](../../case-studies/README.md).

**Status:** Planned — no solutions yet.

## Planned layout

```text
solutions/case-studies/
└── <NN-case-name>/
    ├── README.md           # design reasoning and decisions
    ├── threat-model.md
    ├── security-requirements.md
    ├── findings/           # vulnerability reports and retest evidence
    └── tests/
```

When adding a solution:

1. Link back to the case study and the [case-study template](../../docs/templates/case-study-template.md).
2. Show assets, trust boundaries, data flows, and the threat model.
3. Explain each security decision and its trade-offs.
4. Include findings written with the [vulnerability report template](../../docs/templates/vulnerability-report-template.md).
5. Record retest evidence and remaining risk.
6. Keep all services local and all data fake.

## Navigation

- [Solutions index](../README.md)
- [Case studies index](../../case-studies/README.md)
