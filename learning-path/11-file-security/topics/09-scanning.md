# 09 — Scanning and residual risk

## 1. The Problem

A team adds antivirus scanning and removes the other upload checks: "the scanner will catch malware." A new, unknown payload passes; a crafted PDF with a JavaScript action is not "malware" by signature and executes in a viewer; a quarantined file is later released without rescanning. The scanner gave one answer and the team asked it four questions.

## 2. The Concept

Antivirus / malware scanning is one layer in a defence-in-depth design:

- A clean result means "no signature this engine knew at this moment". It does not prove absence of zero-day or unknown malware.
- It does not prove the file is safe **for your parser**. A document renderer or image library can be exploited by a file the scanner considers clean.
- It does not remove active content from PDF or office documents — that needs content disarm and reconstruct (CDR) or a maintained sanitizer.
- A scan result needs an engine identity, a signature age and a decision. Unknown results go to quarantine; stale signatures are not "clean".
- If enough resources exist, manual review in a sandbox is an additional layer for high-risk content, not a replacement for the others.

Provide a way for users to report illegal or abusive content. Scanning cannot tell you whether a file is appropriate to host.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureScanning.ts`](../examples/vulnerable/src/insecureScanning.ts) returns true for any result, including `unknown` from an empty engine with ancient signatures.

## 4. Secure Solution

[`examples/secure/src/scanning.ts`](../examples/secure/src/scanning.ts):

- `acceptAfterScan` requires status `clean`, a named engine and fresh signatures within a bound.
- `scanningDoesNotProve` lists the residual risks explicitly so no one mistakes a scan for a verdict.

## 5. Verification

[`examples/secure/tests/scanning.test.ts`](../examples/secure/tests/scanning.test.ts) proves clean/fresh results pass, infected, unknown and stale results fail, and the limitation list is named. The vulnerable test shows all results accepted.

**Key takeaways:** scanning is a signal, not a certificate; require engine identity and freshness; quarantine unknowns; keep every other control; document the residual risk. Stage 18 covers security testing generally.

Diagram: [09 — Scanning](../diagrams/09-scanning.md). Sources: [OWASP File Upload Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html), [OWASP ASVS 5.0.0](https://asvs.owasp.org/).
