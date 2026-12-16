# Stage 10 topic notes

The stage README gives the map and shared theory. These notes give the depth for each insecure/secure pair. Open one when you want the database-level reason a control belongs where it does.

| Note | Question it answers |
|---|---|
| [01 — Classification](01-classification.md) | Why is not storing a field better than encrypting it? |
| [02 — Roles and grants](02-roles-and-grants.md) | Why must the application role not own its tables? |
| [03 — Row-level security](03-rls.md) | Who bypasses RLS, and what does `FORCE` change? |
| [04 — Pooled context](04-pooled-context.md) | How does a connection remember the wrong tenant? |
| [05 — SECURITY DEFINER](05-security-definer.md) | Why is `search_path` a security setting? |
| [06 — Query abuse](06-query-abuse.md) | What stops one query from using everything? |
| [07 — Encryption and keys](07-encryption-and-keys.md) | When do you hash, when do you encrypt, and where do keys live? |
| [08 — Data lifecycle](08-data-lifecycle.md) | Why are backups, replicas, exports and logs part of the data? |
| [09 — Boundaries](09-boundaries.md) | What does a shared database let one service see? |

Each note follows the five-part Topic Explanation Guidelines in `AGENTS.md`: **The Problem**, **The Concept**, **Vulnerable Code**, **Secure Solution**, and **Verification**. A beginner should finish a note understanding the problem, the concept, the vulnerability and why the fix works. Every note links the code, its focused diagram and its tests.
