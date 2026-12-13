# Secure threat model example

`src/threatModel.ts` is a design artifact, not an implementation of controls. It records assets, trust boundaries, entry points, assumptions, STRIDE threats, mitigations, residual risk, security requirements, and Given/When/Then acceptance criteria.

## Run the tests

From `learning-path/03-threat-modeling/`:

```sh
npm install
npm test
npm run typecheck
```

## Limits

A model is a hypothesis about risk. It is useful only if it is reviewed, kept current when the design changes, and checked against tests and code. This stage does not implement the controls — later stages do.
