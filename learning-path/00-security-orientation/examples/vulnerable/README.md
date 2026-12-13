# Vulnerable lab configuration example

> **Warning: Intentionally Vulnerable Training Code**
>
> This example contains an intentional security weakness. Run it only in the isolated local lab environment. Do not deploy it, expose it to the internet, use real credentials, or connect it to production systems.

## What is wrong

`src/labConfig.ts` accepts configuration without validation and defaults `LAB_HOST` to `0.0.0.0`. That default means all network interfaces, not just localhost. It also accepts a malformed port and an unlabelled demo.

No server is started by this example. The tests only read the resolved configuration, so nothing is exposed while you study the flaw.

## Run the tests

From `learning-path/00-security-orientation/`:

```sh
npm install
npm test
```

The tests under `tests/` are expected to pass. They document the insecure behavior so you can compare it with the secure example.
