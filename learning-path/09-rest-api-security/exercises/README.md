# Exercises — Stage 09

All exercises are local, use fake values, and contact no server, database or external provider.

## Beginner — Recognize the issue

**Task:** In `../examples/vulnerable/src/insecureInventory.ts`, find why the debug route is reachable. Then explain why a documented API is not an inventory.

**Expected behavior:** You can say that attackers enumerate hosts and paths, and that undocumented and deprecated endpoints need the same controls as current ones.

**Acceptance criteria:**

- [ ] You identify the missing route allowlist.
- [ ] You explain the risk of an unlisted beta host.

## Intermediate — Fix and verify

**Task:** Write a bounded query parser: integer page and page size within small maxima, sort and direction mapped from fixed choices, and a cost ceiling computed before execution. Reject a hostile sort string and a million-row page. Add tests.

**Expected behavior:** Valid queries produce fixed SQL structure and bounded data; invalid ones are refused before any work.

**Acceptance criteria:**

- [ ] Sort column comes from a fixed map, never from request text.
- [ ] Cost is checked before execution.
- [ ] `npm test` and `npm run typecheck` pass.

**Hint 1:** Compare with `../examples/secure/src/querySafety.ts` only after trying your own version.
**Hint 2:** A value can be parameterized; a column name cannot.

## Challenge — Repair the orders API

**Task:** An orders API accepts any method, any content type, a `role` field in the body, a caller-chosen sort column, a million-row page, one global rate counter and a webhook with no signature. Identify the findings, rank them, then write a corrected handler with tests. It must:

- use a route inventory with 404 for unknown and retired routes;
- return 405, 401, 403, 400, 415 and 429 where each belongs;
- project response fields and refuse unexpected body fields;
- bound page size and map sort structure from fixed choices;
- keep per-client token buckets and charge for expensive operations;
- verify webhook signatures over the raw body with a freshness window and event-id deduplication.

**Acceptance criteria:**

- [ ] Unknown routes, wrong methods, missing identities and wrong roles get distinct, generic errors.
- [ ] Hostile sort strings, huge pages and invented fields are refused.
- [ ] One client exhausting its bucket does not affect another.
- [ ] Forged, stale and replayed webhook deliveries do not produce side effects.
- [ ] Tests cover every bullet and `npm test` passes.

**Hint 1:** A gateway check is not object-level authorization; the service must decide.
**Hint 2:** A valid signature proves origin, not freshness — you need both.

## Solutions

Complete worked answers with code and tests are in [`solutions/learning-path/09-rest-api-security/README.md`](../../../solutions/learning-path/09-rest-api-security/README.md).
