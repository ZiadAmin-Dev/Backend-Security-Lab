# Secure HTTP boundary example

The server checks a bearer token before returning data. CORS headers are added only as a browser convenience for an allowed origin; they never decide whether the request is authorized.

The server binds only to `127.0.0.1` and uses a dummy token with a safe default.

## Run the tests

From `learning-path/01-web-and-network-foundations/`:

```sh
npm install
npm test
npm run typecheck
```

## Limits

This example does not implement TLS, sessions, cookies, or CSRF protection. Those belong to later stages. It also does not validate the `Host` header or proxy configuration. See the [lesson README](../../README.md) for the full discussion.
