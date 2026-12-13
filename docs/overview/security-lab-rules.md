# Security Lab Rules

This repository contains intentionally vulnerable examples. They must stay local, isolated, and clearly labeled. The full source is [Section 12 of the curriculum](../roadmap/Backend-Security-Lab-Curriculum.md#12-safe-lab-rules).

## Mandatory rules

- Vulnerable examples are for **local learning only**.
- Bind local vulnerable web servers to `127.0.0.1` by default.
- Never expose a vulnerable example to a public network.
- Use fake users, fake passwords, dummy tokens, and synthetic data.
- Never use real credentials, production database records, or personal information.
- Do not configure vulnerable examples with real payment providers or production integrations.
- Do not point vulnerable examples at internal corporate networks, cloud metadata endpoints, or third-party systems.
- Do not run tests against systems without explicit authorization and a defined scope.
- Do not publish secrets in source code, screenshots, test output, or logs.
- Make the vulnerable state obvious in the directory name, README, and console output.
- Keep vulnerable and secure implementations separate.
- Do not deploy vulnerable examples automatically.
- Use disposable local databases and clean test fixtures.
- Add cleanup instructions for any local service or test data an exercise creates.

## Safe defaults

- Localhost-only binding.
- No real external credentials.
- No external network calls in vulnerable labs unless the lesson specifically requires a controlled mock.
- Low request limits and short timeouts.
- Small test payloads.
- Mocked third-party services.
- Explicit test environment variables.
- Destructive tests restricted to disposable local resources.

## Required warning block

Every vulnerable example must include a warning like this near the top of its README:

> **Warning: Intentionally Vulnerable Training Code**
>
> This example contains an intentional security weakness. Run it only in the isolated local lab environment. Do not deploy it, expose it to the internet, use real credentials, or connect it to production systems.

## Running an example safely

1. Confirm the server listens on `127.0.0.1`, not `0.0.0.0`.
2. Confirm all credentials and data in the example are fake.
3. Use a disposable database or in-memory fixture.
4. Keep request sizes and timeouts small.
5. Stop the server when finished.
6. Follow the cleanup section in the lesson to remove generated files and test data.

## Cleanup checklist

- [ ] Local server processes stopped.
- [ ] Temporary files and uploaded test files removed.
- [ ] Disposable database and fixtures removed.
- [ ] No secrets written to logs, screenshots, or committed files.
- [ ] Environment files restored to dummy values.

## Not allowed

- Scripts that scan or attack arbitrary external targets.
- Testing a system you do not own or have written authorization to assess.
- Using real tokens, API keys, customer records, or production endpoints in a lab example.
