# 07 — Encryption, hashing and keys

## 1. The Problem

A developer "encrypts" passwords with AES and stores the key in the same config file as the database password. Another field uses ECB, so identical values produce identical ciphertext and patterns are visible. Nobody rotates anything. A leaked backup stays readable forever.

## 2. The Concept

- **Hashing is one-way; encryption is reversible.** Passwords and API keys that you only verify get a slow password hash (Stage 04), not encryption. Fields you must read back get encryption.
- **Use authenticated modes.** AES-GCM and AES-CCM provide integrity as well as confidentiality. ECB leaks equality; CBC/CTR without a MAC gives no authenticity. Never invent an algorithm or padding scheme.
- **Nonces must be unique** for a given key and GCM. Use a CSPRNG (`crypto.randomBytes`), never `Math.random()` and never a fixed value.
- **Key separation** — keep keys away from the data they protect. Envelope encryption uses a data-encryption key (DEK) and a separate key-encryption key (KEK).
- **Rotation** — on compromise, after a cryptoperiod, before mode usage limits, or when the algorithm weakens. Have the rotation path ready before you need it, and retain old keys for old backups.
- **Secrets** — never hard-code keys or commit them. Use a secrets manager where possible; avoid environment variables where they can be dumped.
- **In transit** — require TLS with certificate verification. Encryption at rest and TLS solve different problems.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureEncryption.ts`](../examples/vulnerable/src/insecureEncryption.ts) uses ECB, a fixed nonce, a hard-coded key and no rotation.

## 4. Secure Solution

[`examples/secure/src/encryption.ts`](../examples/secure/src/encryption.ts):

- `protectionFor` separates hash, encrypt and plain purposes.
- `encrypt`/`decrypt` perform real AES-256-GCM with a fresh random nonce and an integrity check; a modified tag throws.
- `rotationNeeded`, `keysSeparateFromData` and `secretHardcoded` encode the key-management decisions.

## 5. Verification

[`examples/secure/tests/encryption.test.ts`](../examples/secure/tests/encryption.test.ts) runs a real round-trip with a random lab key, proves tampering fails and checks the management decisions. The vulnerable tests show ECB, nonce 42 and a hard-coded key.

**Key takeaways:** hash what you verify, encrypt what you read; authenticated modes and unique nonces; separate and rotate keys; keep secrets out of source. Stage 04 covers password hashing in depth.

Diagram: [07 — Encryption](../diagrams/07-encryption.md). Sources: [OWASP Cryptographic Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html), [OWASP Database Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Database_Security_Cheat_Sheet.html).
