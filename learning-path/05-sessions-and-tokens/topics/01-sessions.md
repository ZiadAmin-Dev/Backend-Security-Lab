# 01 — Session security

## 1. The Problem

Imagine you log in at a library computer. Someone before you left a browser tab open, and a site put a session id into a link. You click the link, log in as yourself, and walk away. Ten minutes later that other person opens the same link — and they are now *you*, because the server never changed the session id at login.

That attack is called **session fixation**. A session is the server's memory of "this person is logged in". The browser holds only a short id, like a coat-check ticket. If the attacker chooses the ticket before you arrive, the cloakroom hands them your coat.

Two related problems follow: if the ticket never expires, a stolen copy works forever; if logout only clears the browser's copy, a stolen copy still works on the server.

## 2. The Concept

A **session** is a server-side record plus an opaque identifier given to the browser:

- **Session identifier** — a random string, not a name or a number. It is a *bearer credential*: whoever holds it is that user.
- **Session fixation** — the attacker supplies the id before login.
- **Session hijacking** — the attacker obtains a legitimate id afterwards.
- **Rotation** — issuing a new id at login and periodically afterwards, so old copies become useless.
- **Idle timeout** — expire after a period of no activity.
- **Absolute timeout** — expire after a fixed lifetime even if the user stays active.
- **Revocation** — mark a session dead on logout, password change or privilege change.
- **Concurrent sessions** — one user can have several active sessions; each needs its own record.

The security property is mainly confidentiality of the identifier and integrity of the login state. Neither is authorization: a valid session does not prove the user may see a particular order.

![Conceptual illustration: a browser and a server exchange a ticket-shaped session id. A solid teal arrow shows the server issuing a fresh ticket at login; a dashed red arrow shows an attacker replaying an old one; a clock marks expiry.](../../../assets/images/stage-05/01-sessions.svg)

*Illustration, not a literal protocol diagram.* The browser holds only the opaque ticket; the server owns the record, the rotation, and both clocks. Labels stay in this caption instead of inside the image so they remain readable and searchable. The precise message flow is in [01 — Sessions](../diagrams/01-sessions.md).

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureSessions.ts`](../examples/vulnerable/src/insecureSessions.ts):

```ts
const sessions = new Map<string, string>();

export function startSession(sessionId: string, userId: string): string {
  sessions.set(sessionId, userId);
  return sessionId;
}

export function currentUser(sessionId: string): string | null {
  return sessions.get(sessionId) ?? null;
}
```

Why it fails:

- `sessionId` is a **parameter**. The caller decides it. There is no new id at login, so fixation works exactly as in the story.
- There is no clock anywhere. A session from last year still resolves today.
- `logout` deletes the entry. If an attacker kept a copy, reusing it looks like a brand-new session rather than a known dead one.

How an attacker exploits it: send the victim a link containing `?sid=attacker-chosen-id`, wait for the victim to log in, then send that same id from their own browser. The server happily returns the victim's `userId`.

## 4. Secure Solution

[`examples/secure/src/sessions.ts`](../examples/secure/src/sessions.ts) fixes each part:

```ts
export function createSessionManager(options: SessionOptions = {}) {
  const idleMs = options.idleMs ?? 15 * 60 * 1000;
  const absoluteMs = options.absoluteMs ?? 8 * 60 * 60 * 1000;
  const sessions = new Map<string, SessionRecord>();

  function issue(userId: string, now = Date.now()): string {
    const id = randomBytes(32).toString('hex');
    sessions.set(hashId(id), { userId, createdAt: now, lastSeenAt: now, revoked: false });
    return id;
  }

  function rotateOnLogin(oldId: string | undefined, userId: string, now = Date.now()): string {
    if (oldId !== undefined) revoke(oldId);
    return issue(userId, now);
  }
```

Read it slowly:

- `randomBytes(32)` makes the id unguessable. A UUID is *unique* but a session id must also be *secret*.
- `rotateOnLogin` throws away whatever id the browser had before authentication. The attacker's planted id is revoked at the exact moment it would have become powerful.
- `issue` stores a hash of the id, not the id itself, so a leaked store does not hand over live tickets.
- `resolve` checks two independent clocks: time since `lastSeenAt` (idle) and time since `createdAt` (absolute). One stops abandoned sessions, the other caps even a busy one.
- `revoke` flips a `revoked` flag instead of deleting. A revoked id then looks exactly like an unknown id; the caller learns nothing.
- `revokeAllForUser` kills all sessions after a password or privilege change. Otherwise old sessions keep the old authority.

## 5. Verification

Run `npm test` in `learning-path/05-sessions-and-tokens/`, then read [`examples/secure/tests/sessions.test.ts`](../examples/secure/tests/sessions.test.ts):

- *rotates the id at login* — the planted id no longer resolves.
- *expires an idle session* — time since last use matters.
- *enforces an absolute lifetime* — time since issue matters.
- *revokes all sessions after a privilege change* — no stale authority.

**Key takeaways:** the server, not the browser, generates session ids; login is the moment to rotate; idle and absolute timeouts solve different problems; revocation leaves a tombstone so replay looks unknown; in-memory stores are a lab simplification, not a production design.

Diagram: [01 — Sessions](../diagrams/01-sessions.md). Source: [OWASP ASVS 5.0.0](https://asvs.owasp.org/).
