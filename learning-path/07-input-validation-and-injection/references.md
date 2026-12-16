# References — Stage 07

Sources actually consulted for this lesson. The `web-search` skill CLI is not on PATH in this environment (`websearch` was not recognized), so pages were read directly with `webfetch`. Stages 05 and 06 recorded the same constraint.

- [OWASP Injection Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Injection_Prevention_Cheat_Sheet.html) — the three rules: proper input validation, safe APIs, contextual escaping; XPath, scripting languages, OS commands and network protocols. Current page.
- [OWASP Input Validation Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html) — allowlist vs denylist, parse safely then validate, structured data, regex limits, normalization, CRLF in headers, and the note that validation does not replace parameterization or output encoding. Current page.
- [OWASP SQL Injection Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html) — parameter binding, fixed application-owned identifiers, manual escaping discouraged, least-privilege accounts, ORM query languages. Current page.
- [OWASP OS Command Injection Defense Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/OS_Command_Injection_Defense_Cheat_Sheet.html) — avoid OS commands, argument injection, parameterization plus input validation, `--` to end option parsing. Current page.
- [OWASP SSTI Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Template_Injection_Prevention_Cheat_Sheet.html) — templates as code, input only as data, minimal render context, auto-escaping does not stop SSTI. Current page.
- [OWASP LDAP Injection Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/LDAP_Injection_Prevention_Cheat_Sheet.html) — RFC 4515 filter escaping and RFC 4514 DN escaping are different contexts. Current page.
- [OWASP XPath Injection Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/XPath_Injection_Prevention_Cheat_Sheet.html) — fixed expressions with variable binding; compiling does not separate data from syntax. Current page.
- [OWASP XML External Entity Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/XML_External_Entity_Prevention_Cheat_Sheet.html) — reject DOCTYPE, disable external entities, XInclude off, unsupported security setting is a failure. Current page.
- [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) — structured formats, CR/LF log injection, data to exclude, bounded fields. Current page.
- [OWASP ASVS 5.0.0](https://asvs.owasp.org/) — verification requirements. No specific requirement identifier is quoted because the 5.0.0 numbering was not re-verified for this lesson.
- [Zod documentation](https://zod.dev/) and Stage 02's pinned `zod` 4.6.7 — `z.strictObject`, `safeParse` and `z.infer` usage follows the existing stage convention.
- [CWE-20](https://cwe.mitre.org/data/definitions/20.html), [CWE-77](https://cwe.mitre.org/data/definitions/77.html), [CWE-117](https://cwe.mitre.org/data/definitions/117.html), [CWE-611](https://cwe.mitre.org/data/definitions/611.html), [CWE-643](https://cwe.mitre.org/data/definitions/643.html), [CWE-1336](https://cwe.mitre.org/data/definitions/1336.html) — weakness definitions behind the examples.

## Tooling note

The stage pins the same dev toolchain shape as Stages 05 and 06, plus Zod 4.6.7 for strict schemas (ADR-0005). The worked solution has its own pinned toolchain, as the Stage 02 solution does. `npm audit` reports dev-only advisories in Vitest 3.2.7 and its transitive packages whose fix is a major upgrade; that is a repository-wide toolchain decision and was not applied here. The advisories affect the test runner, not the lab examples.

## Local sources

- [Curriculum Stage 07](../../docs/roadmap/Backend-Security-Lab-Curriculum.md#stage-07--input-validation-data-handling-and-injection)
- [Security lab rules](../../docs/overview/security-lab-rules.md)
- [Stage 02](../02-typescript-node-security/README.md) for runtime validation basics
