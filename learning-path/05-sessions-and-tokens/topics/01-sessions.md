# 01 — Session security

## The vulnerable decision

[`examples/vulnerable/src/insecureSessions.ts`](../examples/vulnerable/src/insecureSessions.ts) takes a session id from the caller:

```ts
sessions.set(sessionId, userId);
```

## The secure decision

[`examples/secure/src/sessions.ts`](../examples/secure/src/sessions.ts) issues its own id and rotates it:

```ts
function rotateOnLogin(oldId, userId) {
  if (oldId !== undefined) revoke(oldId);
  return issue(userId);
}
```

## Root cause

The server confused an identifier with a credential. A caller-supplied id is a claim ("use this id for me"), not proof that the caller owns it. There is also no clock in the vulnerable module, so nothing can expire.

## Trust boundary crossed

Browser → server, at login. The moment identity is established, the session id must be replaced; otherwise whatever value the browser had before login becomes the authenticated credential.

## Attacker capability

**Session fixation:** plant a chosen id in the victim's browser, wait for login, then reuse that id. Without expiry, a stolen id works forever. Without revocation tombstones, a replayed id looks brand new.

## Mitigation mechanism

- `randomBytes(32)` makes the id unguessable — unique is not the same as secret.
- `rotateOnLogin` discards the pre-login id: fixation dies at the boundary.
- Two clocks: idle time since last use, absolute time since issue. They stop abandoned sessions and cap even active ones.
- `revoke` marks a tombstone; `revokeAllForUser` invalidates every session after a password or privilege change. A revoked id looks just like an unknown one.

## Trade-offs and limits

Short idle timeouts annoy users; long ones leave sessions around. Absolute expiry forces re-login even for active users. The store is in memory, so it neither survives a restart nor coordinates across services — that is Stage 19. Concurrent sessions are allowed here; device management would need per-device records.

## Source

[OWASP ASVS 5.0.0](https://asvs.owasp.org/) session management requirements. Stage 04 introduced the minimal logout store; this note completes the lifecycle.

## Proof and further reading

- Diagram: [01 — Sessions](../diagrams/01-sessions.md)
- Test: [`examples/secure/tests/sessions.test.ts`](../examples/secure/tests/sessions.test.ts)
- Insecure test: [`examples/vulnerable/tests/insecureSessions.test.ts`](../examples/vulnerable/tests/insecureSessions.test.ts)
