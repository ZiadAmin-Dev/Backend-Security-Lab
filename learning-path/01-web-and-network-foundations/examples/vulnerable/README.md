# Vulnerable HTTP boundary example

> **Warning: Intentionally Vulnerable Training Code**
>
> This example contains an intentional security weakness. Run it only in the isolated local lab. Do not deploy it, expose it to the internet, use real credentials, or connect it to production systems.

## What is wrong

The server treats the `Origin` request header as an authorization decision. `Origin` is supplied by the client, may be absent (for example, `curl` or a server-side client), and is enforced by the *browser*, not by the server. When the header is missing, this server skips the check and returns dummy data to anyone.

The server binds only to `127.0.0.1` and returns synthetic data. The tests start it on a random loopback port and close it afterwards.

## Run the tests

From `learning-path/01-web-and-network-foundations/`:

```sh
npm install
npm test
```

The tests are expected to pass. They document the flaw so you can compare it with the secure example.
