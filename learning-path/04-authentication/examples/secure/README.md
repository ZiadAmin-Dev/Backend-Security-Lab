# Secure account service example

`src/accounts.ts` demonstrates a hardened credential lifecycle:

- bcrypt hashes with a documented cost factor instead of plain-text storage;
- server-assigned `role: 'user'`, so clients cannot grant themselves privilege;
- the same login error for unknown users and wrong passwords, with a dummy bcrypt comparison to reduce timing differences;
- per-account attempt limits;
- random single-use reset tokens stored as hashes with expiry;
- generic responses for unknown reset emails.

All data is fake and no external service is contacted.

## Run the tests

From `learning-path/04-authentication/`:

```sh
npm install
npm test
npm run typecheck
```

## Limits

This is an in-memory teaching example, not a production identity service. It does not implement sessions, MFA, email delivery, persistent storage, or distributed rate limits. Those belong to later stages and case studies.
