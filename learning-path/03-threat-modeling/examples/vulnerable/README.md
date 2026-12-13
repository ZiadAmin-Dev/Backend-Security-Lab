# Insecure design review example

This is not a running server. It represents a common design habit: list the functional work, promise to add security later, and never record what could go wrong.

## What is wrong

`src/designReview.ts` produces a review with:

- no threats,
- no security requirements,
- no trust boundaries,
- residual risk recorded as `unknown`.

The tests document those gaps. In particular, they show that neither the cross-tenant order access case nor the compromised administrator case is represented.

## Run the tests

From `learning-path/03-threat-modeling/`:

```sh
npm install
npm test
```
