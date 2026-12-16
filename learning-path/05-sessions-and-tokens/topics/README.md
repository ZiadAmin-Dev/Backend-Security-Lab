# Stage 05 topic notes

The stage README gives the map and shared theory. These notes give the depth for each secure/insecure pair. Open one when you want to understand *why* a file is unsafe and *how* the other one fixes it.

| Note | Question it answers |
|---|---|
| [01 — Sessions](01-sessions.md) | Why must the server own session id generation, rotation and expiry? |
| [02 — Cookies](02-cookies.md) | What do cookie attributes actually protect, and what do they not? |
| [03 — JWT](03-jwt.md) | What turns a readable string into a trustworthy claim set? |
| [04 — Refresh](04-refresh.md) | How do we make a long-lived credential survivable? |
| [05 — OAuth](05-oauth.md) | How does an authorization code stay bound to one client and one browser? |
| [06 — OIDC](06-oidc.md) | Why is an ID token not an access token? |
| [07 — API keys](07-api-keys.md) | How does a credential for a program stay limited? |

Each note follows the five-part Topic Explanation Guidelines in `AGENTS.md`: **The Problem**, **The Concept**, **Vulnerable Code**, **Secure Solution**, and **Verification**. A beginner should finish a note understanding the problem, the concept, the vulnerability and why the fix works. Every note links the code, its focused diagram and its tests.
