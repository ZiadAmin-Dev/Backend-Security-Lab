# Lab 3 — ReDoS and body limits

**Properties:** one request cannot turn a short input into expensive work, and a body cannot exceed a configured size.

| Version | What to look at |
|---|---|
| `vulnerable/src/matcher.ts` | `/^(a+)+$/` backtracks catastrophically; `JSON.parse` gets an unbounded string. |
| `secure/src/matcher.ts` | Linear character scan with a length cap; byte check before parsing; a `WorkGate` for concurrency. |

Run from the stage root: `npm test examples/redos-and-body-limits`.

The vulnerable test uses 24 `a`s plus `!` and compares elapsed time with a linear regular expression. The secure tests assert the crafted input stays fast, oversized input is rejected, and the gate refuses extra work.

**Reset:** no persistent state; nothing to clean up.

**Limits:** the timing assertion is a demonstration on one machine, not a complexity proof or a benchmark. The byte check does not bound JSON depth or array length; add schema limits for attacker-controlled structure. A concurrency gate in one process does not bound a distributed fleet.
