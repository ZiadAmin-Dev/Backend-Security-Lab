# Vulnerable account service example

> **Warning: Intentionally Vulnerable Training Code**
>
> This example contains intentional security weaknesses. Run it only in the isolated local lab. Do not deploy it, expose it to the internet, use real credentials, or connect it to production systems.

## What is wrong

`src/accounts.ts` stores passwords in plain text, trusts a client-supplied `role`, returns different login errors for unknown users and wrong passwords, has no attempt limit, and uses a predictable reset token.

The service is an in-memory module with fake data. No server is started and no external service is contacted.

## Run the tests

From `learning-path/04-authentication/`:

```sh
npm install
npm test
```

The tests are expected to pass. They document the flaws so you can compare them with the secure example.
