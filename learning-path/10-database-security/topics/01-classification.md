# 01 — Data classification and minimization

## 1. The Problem

An orders endpoint returns the whole row: email, phone, internal risk note, a national identifier added last quarter. Nobody changed the endpoint when that column was added, but the column started appearing in every response and in the test database. Storing and returning everything by default turns any future field into a leak.

## 2. The Concept

**Classification** labels data by sensitivity: public, internal, confidential or restricted. It is not decoration — it drives storage, read permission, masking, retention and export controls.

- **PII** (personally identifiable information) needs extra care. Minimize collection first: the best-protected field is the one you never stored.
- **Projection** selects only the fields an endpoint promises. A new secret column is invisible until someone deliberately adds a rule.
- **Masking and anonymization** let tests exercise realistic shapes without real identities. A "mask" that returns the original value is not a mask.
- **Retention** is a dated decision. Data kept forever is data available forever.
- **Test data** must be synthetic. Real-looking emails and long digit sequences in a fixture are a warning sign.

Classification supports Stage 06's field-level authorization; it does not replace it.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureClassification.ts`](../examples/vulnerable/src/insecureClassification.ts) returns the whole record, "masks" by returning the input unchanged and never deletes anything.

## 4. Secure Solution

[`examples/secure/src/classification.ts`](../examples/secure/src/classification.ts):

- `projection` compares classification ranks and returns only fields the viewer may see.
- `mask` rewrites email and phone shapes for test fixtures.
- `retentionExpired` enforces a real date-based policy.
- `looksLikeRealPersonalData` is a crude fixture guard, not a privacy guarantee.

## 5. Verification

[`examples/secure/tests/classification.test.ts`](../examples/secure/tests/classification.test.ts) checks each viewer's fields, masked shapes, retention boundaries and fixture detection. The vulnerable tests show the whole record escape.

**Key takeaways:** collect less; project explicitly; mask test data; enforce retention with a date. Stage 10's other notes cover how the database enforces access to what remains.

Diagram: [01 — Classification](../diagrams/01-classification.md). Sources: [OWASP Cryptographic Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html), [OWASP ASVS 5.0.0](https://asvs.owasp.org/).
