# 03 — Bounded Work and ReDoS

## 1. The problem

A search endpoint accepts a tag and tests it with this pattern:

```ts
/^(a+)+$/.test(input);
```

For a string of twenty `a` characters followed by `!`, the engine tries an enormous number of ways to split the `a`s before concluding there is no match. One short request can keep a CPU core busy. This is regular expression denial of service (ReDoS), and OWASP ASVS v5.0.0 requirement **V1.3.12** asks that regular expressions be free of elements causing exponential backtracking and that untrusted input be sanitized to mitigate it.

Even without a bad regex, unbounded `JSON.parse` of a huge body, a recursive function driven by input depth, or a loop whose count comes from a request field can turn one cheap request into expensive work.

## 2. The concept

**Bounded work** means a request's cost is limited by configuration, not by the attacker. Three limits do most of the work:

1. **Size limit before parsing.** Reject a body larger than `MAX_BYTES` before calling `JSON.parse`. A cheap check first; expensive validation afterwards — the OWASP DoS cheat sheet calls this "using validation that is cheap in resources first".
2. **Complexity limit.** Cap depth, array length, loop iterations, and regex input length. Check combinations too: a shallow but very wide object can still be expensive.
3. **Linear-time logic.** Prefer a deterministic string algorithm to a backtracking regex. Where a regex is needed, avoid nested or overlapping quantifiers like `(a+)+`, `(a|aa)+`, and ambiguous alternations near a long tail.

A backtracking engine may take exponential time; a linear engine takes time proportional to input length. JavaScript's RegExp is backtracking, so structure matters. OWASP's [DoS cheat sheet](https://cheatsheetseries.owasp.org/cheatsheets/Denial_of_Service_Cheat_Sheet.html) notes that engines such as RE2, Go's `regexp`, and .NET's `RegexOptions.NonBacktracking` avoid this class by construction; otherwise set a match timeout and limit input length first.

**Concurrency limits** complement size limits. Even bounded work becomes unbounded when ten thousand requests run it at once. A gate that allows at most N operations, with a fast rejection beyond that, protects the remaining capacity. This is also the backpressure idea: if the consumer cannot keep up, tell the producer immediately instead of accumulating a queue.

### Validation order

Check in this order: method and path → authentication → content length → content type → schema → business meaning → expensive work. Each early check is cheap and removes requests before they reach the costly stage.

## 3. Vulnerable code

```ts
// VULNERABLE — teaching example only
export function isTagLine(input: string): boolean {
  return /^(a+)+$/.test(input); // nested quantifier: exponential on "aaa...!"
}

export function parseBody(raw: string): unknown {
  return JSON.parse(raw); // no size or depth limit
}
```

Both functions are syntactically correct and return the right answer for ordinary inputs. The failure is only visible under hostile input or volume.

**Impact.** CPU exhaustion, event-loop blocking (which also breaks the timeouts from [Topic 02](02-timeouts-and-connection-limits.md)), memory pressure from huge parsed structures, and a service that appears healthy until one request makes it unresponsive.

## 4. Secure solution

```ts
// SECURE — teaching example
const MAX_TAG_LENGTH = 64;

export function isTagLine(input: string): boolean {
  // Linear scan: every character is examined once. No backtracking.
  if (input.length > MAX_TAG_LENGTH) return false;
  return input.length > 0 && [...input].every((c) => c === "a");
}

export function parseBoundedBody(raw: string, maxBytes: number): unknown {
  // Cheap check first. Buffer.byteLength counts UTF-8 bytes, not characters.
  if (Buffer.byteLength(raw, "utf8") > maxBytes) throw new Error("body too large");
  return JSON.parse(raw);
}
```

The scan is linear and the length cap prevents one request from monopolising CPU. For JSON, a size cap is a floor, not a ceiling: also add depth and array-length limits if structure is attacker-controlled, and catch the parse error so it becomes a domain error rather than a 500 with a parser message.

A concurrency gate bounds simultaneous work:

```ts
export class WorkGate {
  private active = 0;
  constructor(private readonly max: number) {}

  tryEnter(): boolean {
    if (this.active >= this.max) return false;
    this.active += 1;
    return true;
  }

  exit(): void { this.active = Math.max(0, this.active - 1); }
}
```

Always pair `tryEnter` with `exit` in `finally` so a failure does not permanently consume a slot.

## 5. Verification

The [ReDoS and body limits lab](../examples/redos-and-body-limits/README.md) compares the crafted input against both implementations. It measures elapsed time for the nested-quantifier pattern and the linear scan, asserts an oversized body is rejected before parsing, and checks the gate refuses work beyond its limit.

```bash
npm install
npm test
```

The timing assertion is a demonstration, not a benchmark: it uses one crafted input on one machine and a generous threshold. What the test proves is that the vulnerable pattern is measurably slower than the linear alternative for that input; it does not prove the secure pattern is safe at all lengths or that other engines behave the same.

### Key takeaways

- Validate cheaply first, then do expensive work.
- Cap body bytes before parsing and cap structure depth and breadth.
- Avoid nested or overlapping quantifiers; use a linear check when you can.
- Bound concurrency as well as per-request cost, and release slots in `finally`.
- A timing test is evidence about one input on one machine, not a formal complexity proof.

### References

- [OWASP ASVS 5.0.0](https://asvs.owasp.org/) — v5.0.0-1.3.12 (ReDoS), v5.0.0-2.4.1 (anti-automation), v5.0.0-4.2.5 (overly long headers causing DoS).
- [OWASP Denial of Service Cheat Sheet — Input validation](https://cheatsheetseries.owasp.org/cheatsheets/Denial_of_Service_Cheat_Sheet.html) — cheap validation first, request size, ReDoS.
