# Stage 07 topic notes

The stage README gives the map and shared theory. These notes give the depth for each insecure/secure pair. Open one when you want to understand *why* a value became an instruction and *how* the other version keeps it as data.

| Note | Question it answers |
|---|---|
| [01 — Untrusted input](01-untrusted-input.md) | What does validation actually do, and why is a blocklist not one? |
| [02 — Runtime schemas](02-runtime-schemas.md) | How does a strict schema stop unexpected fields at the boundary? |
| [03 — SQL injection](03-sql-injection.md) | Why do parameters work for values but not for column names? |
| [04 — NoSQL injection](04-nosql-injection.md) | How can an object become a query operator? |
| [05 — Command injection](05-command-injection.md) | Why is a shell string the wrong shape for a command? |
| [06 — Templates and encoding](06-templates-and-encoding.md) | Why does the same value need different encoding in different places? |
| [07 — Other interpreters](07-other-interpreters.md) | How do LDAP, XPath, XML and headers get abused? |
| [08 — Safe logging](08-safe-logging.md) | How can one request write two log events and leak a token? |

Each note follows the five-part Topic Explanation Guidelines in `AGENTS.md`: **The Problem**, **The Concept**, **Vulnerable Code**, **Secure Solution**, and **Verification**. A beginner should finish a note understanding the problem, the concept, the vulnerability and why the fix works. Every note links the code, its focused diagram and its tests.
