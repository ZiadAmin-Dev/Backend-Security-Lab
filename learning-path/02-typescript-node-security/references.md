# References — Stage 02

Sources checked for this lesson.

## TypeScript and validation

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html) — type assertions, `unknown`, strict mode, and compiler behavior.
- [TSConfig reference](https://www.typescriptlang.org/tsconfig) — `strict` and `noUncheckedIndexedAccess`.
- [Zod — Basic usage](https://zod.dev/basics) — schemas, `.parse()`, `ZodError`, `.safeParse()`, and `z.infer`. Zod 4.6.7 was installed for this stage.
- [OWASP JavaScript and TypeScript Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/JavaScript_and_TypeScript_Security_Cheat_Sheet.html) — compile-time limitations, runtime validation, prototype pollution, dynamic code execution, and JavaScript-specific pitfalls. Read 13 December 2026.

## Node.js runtime

- [Node.js Security Best Practices](https://nodejs.org/en/learn/getting-started/security-best-practices) — runtime threats, dependencies, and resource handling. Read 13 December 2026.
- [Node.js Permission Model](https://nodejs.org/api/permissions.html) — runtime restrictions; check flag stability before relying on it.
- [Node.js Child Processes](https://nodejs.org/api/child_process.html) — use safe APIs when process execution is needed later.

## Local sources

- [Curriculum Stage 02](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-02--typescript-and-nodejs-security-foundations)
- [Security lab rules](../../docs/overview/security-lab-rules.md)
- [Stage 01](../../learning-path/01-web-and-network-foundations/README.md)

## Research note

The `web-search` skill CLI is unavailable and built-in web search returned HTTP 402. References were read directly from official publisher pages with `webfetch`; no search-result snippets were used as evidence.
