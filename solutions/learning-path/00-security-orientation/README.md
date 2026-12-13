# Solutions — Stage 00

Complete worked answers for the [Stage 00 exercises](../../../learning-path/00-security-orientation/exercises/README.md). Every exercise is actually solved here with code and tests, not just described. Do not open this file before attempting the exercises.

## Beginner — Recognize the issue

The insecure line is:

```ts
host: env.LAB_HOST ?? '0.0.0.0',
```

`??` uses the right-hand value when the environment variable is missing. `0.0.0.0` is the wildcard bind address: the process accepts connections on every IPv4 interface. `127.0.0.1` is loopback only. The test that documents this is `examples/vulnerable/tests/labConfig.test.ts`.

## Intermediate — Fix and verify

Full solution code: [`src/labConfig.ts`](../../../learning-path/00-security-orientation/examples/secure/src/labConfig.ts).
Full regression tests: [`tests/labConfig.test.ts`](../../../learning-path/00-security-orientation/examples/secure/tests/labConfig.test.ts).

Core of the fix:

```ts
const ALLOWED_HOSTS = new Set(['127.0.0.1', 'localhost']);
const host = env.LAB_HOST ?? '127.0.0.1';
if (!ALLOWED_HOSTS.has(host)) {
  throw new LabConfigError('LAB_HOST must be 127.0.0.1 or localhost for a local lab example.');
}
```

Reasoning:

- The default is safe, so a forgotten variable cannot expose the demo.
- An allowlist is clearer than a blocklist, which would have to name every bad address.
- The check runs before any server could listen, so an invalid value cannot reach a socket.
- The port is validated as an integer from 1 to 65535 instead of becoming `NaN`.

Tests prove the default host, the allowlist, rejected ports, the empty-label check, and that error messages do not echo environment values.

Limitations: this validates strings, not the network. `localhost` may resolve to IPv6 `::1`; the caller must use the validated value; OS firewall rules remain a separate control.

## Challenge — Security review of a setup script

Original snippet:

```ts
const host = process.env.HOST ?? '0.0.0.0';
const port = Number(process.env.PORT);
const debug = process.env.DEBUG !== 'false';
console.log('starting', host, port, process.env.API_TOKEN);
```

### Findings and fixes

| # | Finding | Root cause | Fix |
|---:|---|---|---|
| 1 | Secret written to output | `API_TOKEN` is passed to `console.log` | Build a message from non-sensitive config only |
| 2 | Insecure default host | `?? '0.0.0.0'` | Default to `127.0.0.1` and allowlist localhost values |
| 3 | Debug on by default | `!== 'false'` is true when absent | Use `=== 'true'` as explicit opt-in |
| 4 | Unvalidated port | `Number()` of missing or malformed input is `NaN` | Require an integer from 1 to 65535 |

Finding 1 matters most: exposure is immediate and hard to undo. Finding 2 is next because it changes who can reach the service.

### Complete corrected implementation

File: [`src/secureSetup.ts`](src/secureSetup.ts)

```ts
export interface SetupConfig {
  readonly host: '127.0.0.1' | 'localhost';
  readonly port: number;
  readonly debug: boolean;
}

export class SetupConfigError extends Error {
  override readonly name = 'SetupConfigError';
}

const ALLOWED_HOSTS = new Set(['127.0.0.1', 'localhost']);
const MIN_PORT = 1;
const MAX_PORT = 65535;

export function resolveSetupConfig(
  env: Record<string, string | undefined>,
): SetupConfig {
  const host = env.HOST ?? '127.0.0.1';
  if (!ALLOWED_HOSTS.has(host)) {
    throw new SetupConfigError('HOST must be 127.0.0.1 or localhost.');
  }

  const port = Number(env.PORT ?? '3000');
  if (!Number.isInteger(port) || port < MIN_PORT || port > MAX_PORT) {
    throw new SetupConfigError('PORT must be an integer from 1 to 65535.');
  }

  const debug = env.DEBUG === 'true';
  return { host, port, debug };
}

export function formatStartupMessage(config: SetupConfig): string {
  return `starting ${config.host} ${config.port} debug=${config.debug}`;
}
```

The token is never read, so it cannot be logged. The host and port are validated before the config is returned.

### Tests that verify the fix

File: [`tests/secureSetup.test.ts`](tests/secureSetup.test.ts)

```ts
import { describe, expect, it } from 'vitest';
import {
  formatStartupMessage,
  resolveSetupConfig,
  SetupConfigError,
} from '../src/secureSetup.js';

describe('Stage 00 challenge solution', () => {
  it('uses safe defaults when all variables are absent', () => {
    expect(resolveSetupConfig({})).toEqual({
      host: '127.0.0.1', port: 3000, debug: false,
    });
  });

  it.each(['0.0.0.0', '192.168.1.10', 'example.com'])(
    'rejects non-local host %s',
    (host) => {
      expect(() => resolveSetupConfig({ HOST: host })).toThrow(SetupConfigError);
    },
  );

  it.each(['abc', '0', '70000', '3000.5'])(
    'rejects invalid port %s',
    (port) => {
      expect(() => resolveSetupConfig({ PORT: port })).toThrow(SetupConfigError);
    },
  );

  it('enables debug only with an explicit true', () => {
    expect(resolveSetupConfig({}).debug).toBe(false);
    expect(resolveSetupConfig({ DEBUG: 'true' }).debug).toBe(true);
  });

  it('never writes a token value to the startup message', () => {
    const config = resolveSetupConfig({ API_TOKEN: 'dummy-secret' });
    const message = formatStartupMessage(config);
    expect(message).not.toContain('dummy-secret');
    expect(message).not.toContain('API_TOKEN');
  });
});
```

Run the solution tests with the stage's local Vitest binary:

```sh
cd solutions/learning-path/00-security-orientation
../../../learning-path/00-security-orientation/node_modules/.bin/vitest run
```

Limitations: the solution validates configuration and the startup message only. It does not start a server, enforce a firewall, or resolve the IPv6 `localhost` difference.

## Safety note

All values are dummy values. Never run these examples against a real network interface, account, or token.
