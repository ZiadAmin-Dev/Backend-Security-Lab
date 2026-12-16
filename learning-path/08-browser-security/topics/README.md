# Stage 08 topic notes

The stage README gives the map and shared theory. These notes give the depth for each insecure/secure pair. Open one when you want to understand *which side* — browser or server — owns a decision.

| Note | Question it answers |
|---|---|
| [01 — XSS contexts](01-xss-contexts.md) | Why does the same value need different encoding in different places? |
| [02 — CSRF](02-csrf.md) | Why are cookies not proof of user intent? |
| [03 — CORS](03-cors.md) | What does CORS actually decide, and what does it not? |
| [04 — CSP](04-csp.md) | How does a nonce stop an injected script? |
| [05 — Security headers](05-security-headers.md) | Which browser behaviours can headers influence? |
| [06 — Clickjacking](06-clickjacking.md) | Why is a frame-buster not enough? |
| [07 — Open redirects](07-open-redirects.md) | Why does a trusted prefix not mean a trusted destination? |
| [08 — Browser storage](08-browser-storage.md) | Where should a token live, and what does XSS do to that choice? |

Each note follows the five-part Topic Explanation Guidelines in `AGENTS.md`: **The Problem**, **The Concept**, **Vulnerable Code**, **Secure Solution**, and **Verification**. A beginner should finish a note understanding the problem, the concept, the vulnerability and why the fix works. Every note links the code, its focused diagram and its tests.
