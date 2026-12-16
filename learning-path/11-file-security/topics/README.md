# Stage 11 topic notes

The stage README gives the map and shared theory. These notes give the depth for each insecure/secure pair. Open one when you want the reason a file control belongs at a particular hop.

| Note | Question it answers |
|---|---|
| [01 — Upload boundary](01-upload-boundary.md) | Why are the filename and `Content-Type` only claims? |
| [02 — Content inspection](02-content-inspection.md) | What do magic bytes prove, and what do they not? |
| [03 — Paths](03-paths.md) | Why is stripping `../` not containment? |
| [04 — Archives](04-archives.md) | How can a tiny archive become a huge problem? |
| [05 — Processing](05-processing.md) | Why does the parser need a sandbox, not a flag? |
| [06 — Storage and temp](06-storage-and-temp.md) | Where should an upload live, and what happens to temp files? |
| [07 — Download authorization](07-download-authorization.md) | Who may fetch a stored file? |
| [08 — Delivery headers](08-delivery-headers.md) | How does a file become executable in your origin? |
| [09 — Scanning](09-scanning.md) | What does a clean antivirus result actually prove? |

Each note follows the five-part Topic Explanation Guidelines in `AGENTS.md`: **The Problem**, **The Concept**, **Vulnerable Code**, **Secure Solution**, and **Verification**. A beginner should finish a note understanding the problem, the concept, the vulnerability and why the fix works. Every note links the code, its focused diagram and its tests.
