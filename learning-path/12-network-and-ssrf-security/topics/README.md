# Stage 12 topic notes

The stage README gives the map and shared theory. These notes give the depth for each insecure/secure pair. Open one when you want the reason an outbound control belongs at a particular hop.

| Note | Question it answers |
|---|---|
| [01 — URL boundary](01-url-boundary.md) | Why is a URL string not a destination? |
| [02 — Address policy](02-address-policy.md) | Which address will the socket actually connect to? |
| [03 — Redirects](03-redirects.md) | What happens on the next hop? |
| [04 — Egress policy](04-egress-policy.md) | Where may this service connect at all? |
| [05 — Request budget](05-request-budget.md) | What does one outbound request cost? |
| [06 — Webhooks](06-webhooks.md) | Is this delivery genuine, fresh and new? |
| [07 — Host header](07-host-header.md) | Which host did the caller ask for? |
| [08 — Framing](08-framing.md) | Where does one request end and the next begin? |
| [09 — Remote fetching](09-remote-fetching.md) | Which URLs inside content may be fetched? |

Each note follows the five-part Topic Explanation Guidelines in `AGENTS.md`: **The Problem**, **The Concept**, **Vulnerable Code**, **Secure Solution**, and **Verification**. A beginner should finish a note understanding the problem, the concept, the vulnerability and why the fix works. Every note links the code, its focused diagram and its tests.
