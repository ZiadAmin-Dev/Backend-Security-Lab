# Secure lab configuration example

This example shows the safer design decision for the Stage 00 lab: localhost-only by default, an explicit allowlist for hosts, and validation of the port and label.

No server is started here. The module resolves configuration only, so the test run cannot expose a service.

## Run the tests

From `learning-path/00-security-orientation/`:

```sh
npm install
npm test
npm run typecheck
```

## Limits

This module validates values, not the network. A later example must still pass the resolved host to the server, and the operating system firewall remains a separate control. See the [lesson README](../../README.md) for the full discussion.
