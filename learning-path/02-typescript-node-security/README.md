# Stage 02 — TypeScript and Node.js Security Foundations

**Status:** Published — tests run; learner completion not recorded.
**Goal:** Understand how JavaScript runtime behavior and TypeScript's compile-time type system affect application security.
**Prerequisites:** [Stage 00](../00-security-orientation/README.md) and [Stage 01](../01-web-and-network-foundations/README.md).
**Estimated time:** 90–120 minutes.

The topic list comes from [Stage 02 in the curriculum](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-02--typescript-and-nodejs-security-foundations).




## 1. Stage Overview

TypeScript compile-time types versus runtime values and Node.js runtime risks. It matters because assertions and JavaScript object behavior create real security failures. The learner can validate untrusted values with Zod and explain prototype pollution.


## 2. Prerequisites

[Stage 00](../00-security-orientation/README.md) and [Stage 01](../01-web-and-network-foundations/README.md). Basic TypeScript syntax assumed.


## 3. Learning Objectives

Explain why `as` does not validate; use `unknown` at boundaries; derive types from schemas; reject unexpected fields; explain prototype pollution and unsafe merging; list Node.js process, path, and resource risks.


## 4. Topics and Subtopics

TypeScript security, JavaScript pitfalls (prototypes, `__proto__`, dynamic code, ReDoS, global state), Node.js runtime security (processes, env, paths, event loop, permissions), and a full validation-boundary example. Depth: small functions with tests.


## 5. Practical Backend Context

Pure TypeScript functions for registration input and settings merge, with Zod and Vitest. No servers are started.


## 6. Practical Labs and Implementation Plan

Unsafe cast versus strict Zod schema; recursive merge pollution versus allowlisted null-prototype merge; tests for missing, malformed, extra, and malicious values; design exercise mapping trust boundaries.


## 7. Testing and Verification

Run `npm test` and `npm run typecheck`; verify both flaw demonstration and fix. State what the tests prove and that validation is not authorization.


## 8. Common Mistakes and Misconceptions

Treating types as validation; using `any`; using `!` on untrusted input; recursive merges of parsed JSON; assuming strict mode checks runtime data.


## 9. References

OWASP JavaScript and TypeScript Security Cheat Sheet, TypeScript docs, Zod docs, Node.js Security Best Practices, and the [stage references](references.md).
## Lesson

### 1. Motivation and problem

A backend handler declares this type:

```ts
interface CreateUserInput {
  email: string;
  role: 'user' | 'admin';
}
```

Then it writes `const input = req.body as CreateUserInput`. The compiler is satisfied. At runtime, an HTTP caller can send `role: "admin"` with no email at all. The type system has disappeared; nothing checked the value.

TypeScript helps developers, but it is not a security boundary. This stage teaches where compile-time guarantees end and where runtime checks must begin.

### 2. Mental model

#### TypeScript security

| Idea | Meaning |
|---|---|
| Compile-time types | Exist only while compiling; erased from the running program. |
| Runtime values | The actual data in a request, file, or environment variable. |
| `unknown` | A value we must narrow before use. Safer than `any`. |
| `any` | Disables type checking for that value; it can spread through a codebase. |
| Type assertion (`as`) | A statement of what the developer wants the compiler to assume. It checks nothing. |
| Non-null assertion (`!`) | Tells the compiler "this is not null"; it does not create a value. |
| Strict mode | A group of compiler options that catch more mistakes. |
| `noUncheckedIndexedAccess` | Treats indexed access as possibly `undefined`. |
| Schema validation | A runtime check that parses untrusted data and produces a trustworthy value. |
| Derived type | A static type inferred from the same schema, so type and check agree. |

Use schemas at trust boundaries: request bodies, query strings, environment variables, parsed JSON, and messages from other services.

#### JavaScript pitfalls

- Prototypes and the prototype chain: objects inherit properties; `__proto__`, `constructor`, and `prototype` are special names used in attacks.
- Prototype pollution: untrusted keys written into an object can reach `Object.prototype` and affect unrelated objects.
- Unsafe merging: recursive merge functions that read inherited properties are a common cause.
- Dynamic code execution: `eval()` and `new Function()` turn strings into code; avoid them for untrusted input.
- Unsafe dynamic dispatch: calling a property named by a client can reach unexpected functions.
- ReDoS: a regular expression with catastrophic backtracking can block the event loop.
- Unsafe property access and inheritance assumptions: a property may come from the prototype, not the object.
- Monkey patching and mutable global state: one module can change behaviour for every other module.
- Unsafe deserialization: parsed data is data, not automatically a trusted object.

#### Node.js runtime

Node.js gives a backend powerful capabilities: child processes, file system access, environment variables, native addons, and network access. Relevant risks include unsafe process execution, path handling mistakes, event-loop blocking, unbounded CPU or memory use, unhandled promise rejections, and missing resource cleanup.

The Node.js permission model can restrict file, network, and child-process access at runtime. Check the current Node.js documentation before relying on specific flags. See [Node.js Security Best Practices](https://nodejs.org/en/learn/getting-started/security-best-practices).

A boundary diagram is in [diagrams/validation-boundary.md](diagrams/validation-boundary.md).

### 3. Technical explanation

A type assertion changes a compile-time view of a value. A schema check inspects the value at runtime and either returns a new validated value or throws. These are different operations.

With Zod, a strict object schema rejects unknown keys, and `z.infer<typeof schema>` produces the static type. The schema is the single source of truth. Validating with `.parse()` returns a clone; `.safeParse()` returns a result object instead of throwing.

Validate before using a value, not after. Once an unvalidated value has been merged into configuration or passed as an object property, tracing the damage is much harder.

### 4. Practical backend example

Two pure local modules compare the approaches; neither starts a server:

- Vulnerable: [examples/vulnerable/src/validation.ts](examples/vulnerable/src/validation.ts)
- Secure: [examples/secure/src/validation.ts](examples/secure/src/validation.ts)

The tests cover malformed, missing, unexpected, and maliciously shaped values, as the curriculum's Stage 02 practical work requires.

### 5. Vulnerable versus secure

> **Warning: Intentionally Vulnerable Training Code**
>
> Run the vulnerable example only in the isolated local lab.

#### Vulnerable implementation

```ts
const input = body as CreateUserInput;      // checks nothing
target[key] = mergeSettings(next, value);   // may write to Object.prototype
```

**Why it is wrong:** the assertion produces no runtime check. The recursive merge reads `target['__proto__']`, which resolves to `Object.prototype`, then writes attacker-controlled fields onto it.

**How it is demonstrated safely:** tests call the functions directly with fake objects and a JSON payload containing `__proto__`; the polluted test property is deleted after each test.

#### Secure implementation

```ts
export const createUserSchema = z.strictObject({
  email: z.string().email(),
  role: z.literal('user').default('user'),
  displayName: z.string().min(1).max(50),
});

export function register(body: unknown): CreateUserInput {
  return createUserSchema.parse(body);
}
```

**Why it works:** the value is parsed at runtime; unknown keys are rejected; the client cannot choose the `admin` role; and the static type comes from the same schema. Settings are copied by an allowlist into a null-prototype object, so special keys cannot reach `Object.prototype`.

**Limitations:** validation does not authenticate the caller, enforce request size limits, or authorize an action. Those belong to Stages 04, 06, and 07. A schema also needs to reflect business rules — this one is an example, not a universal registration policy.

#### Comparison

| Aspect | Vulnerable | Secure |
|---|---|---|
| Trusted value | Assumed by `as` | Produced by `.parse()` |
| Missing fields | Silently accepted | Rejected |
| Extra fields | Passed through | Rejected by strict schema |
| Client role | Honoured | Not accepted |
| Prototype pollution | Possible | Rejected before write |
| Remaining risk | Many | Authorization, limits, identity |

### 6. Testing and verification

From `learning-path/02-typescript-node-security/`:

```sh
npm install
npm test
npm run typecheck
```

Vulnerable tests document the missing-field, wrong-type, admin-role, extra-field, and pollution behavior. Secure tests prove rejection of each of those plus correct acceptance of a valid body and settings. The prototype-pollution tests clean up the property they create.

The tests prove local function behavior under strict mode with Zod 4.6.7. They do not prove that a real HTTP layer calls the validator, or that the rest of the application is safe.

### 7. Trade-offs and real-world context

Schemas add a small amount of code and a runtime cost, but they turn vague uncertainty into an explicit boundary. Strict schemas can be less flexible when clients send extra fields; that is usually a feature, because unexpected fields are often how privilege fields sneak in.

Deep validation of large untrusted arrays can be expensive; bound sizes before parsing (Stage 07). In production, combine validation with authentication, authorization, and least-privilege runtime configuration.

### 8. Common mistakes

- Treating `as` or a generic type parameter as validation.
- Using `any` for request bodies; prefer `unknown` plus a schema.
- Using `!` to silence a possibly-undefined value from untrusted input.
- Believing strict mode checks runtime data.
- Recursive merging of parsed JSON without rejecting `__proto__`, `constructor`, and `prototype`.
- Allowing clients to set privileged fields through a loose schema.
- Forgetting that Node.js permissions and process capabilities need explicit configuration.
- Skipping cleanup after a pollution demonstration.

### 9. Exercises

See [exercises/README.md](exercises/README.md). Complete worked answers with code and tests are in [`solutions/`](../../solutions/learning-path/README.md).

### 10. Knowledge check

1. Why does `as CreateUserInput` not validate a request body?
2. What is the difference between `unknown` and `any` at a trust boundary?
3. Why does the recursive merge pollute `Object.prototype`?
4. What does `z.strictObject` add over a plain TypeScript interface?
5. What do the secure tests prove, and what do they not prove?

### 11. References

See [references.md](references.md).

### 12. Cleanup

No servers or files are created. If you add experiments:

1. Remove temporary scripts and generated files.
2. Delete local `.env` files; keep `.env.example` only.
3. Confirm no test left a property on `Object.prototype`.

### Completion

This lesson is implemented and its tests were run. The learner completes it by building a validation boundary, explaining the root cause of the cast flaw and the pollution flaw, and answering the knowledge check. Record that in [progress.md](../../docs/progress/progress.md).

## Navigation

- [Learning path](../README.md)
- [Curriculum Stage 02](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-02--typescript-and-nodejs-security-foundations)
- [Stage specification template](../../docs/templates/stage-spec-template.md)
- [Progress](../../docs/progress/progress.md)
