# Lab 1 — Price manipulation

**Invariant:** the amount charged is derived from server-owned catalog data, never from client-supplied price or total fields.

| Version | What to look at |
|---|---|
| `vulnerable/src/checkout.ts` | Copies `input.total` straight into the result. Quantity validation gives a false sense of safety. |
| `secure/src/checkout.ts` | Looks up the price in `CATALOG_CENTS`, rebuilds the input from named fields, and enforces a business range. |

Run from the stage root: `npm test examples/price-manipulation`.

The vulnerable test passes while the bug is present — it proves a television can be bought for one cent. The secure tests fail if the catalog lookup or the range checks are removed.

**Reset:** this lab holds no persistent state. No cleanup is needed.

**Limits:** the catalog is a hard-coded map for teaching. A real catalog lives in a database and a real checkout also applies server-approved discounts, tax, and currency rules. Those belong with the same "derive it server-side" habit, not with more client trust.
