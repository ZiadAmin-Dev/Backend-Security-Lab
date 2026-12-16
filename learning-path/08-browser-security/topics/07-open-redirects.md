# 07 — Open redirects

## 1. The Problem

A login link looks safe: `https://good.example/login?next=https://evil.test`. The user trusts the domain they see, logs in, and is sent to a convincing phishing page. A check like `target.startsWith('https://good.example')` was supposed to prevent this — and happily accepts `https://good.example@evil.test` and `https://good.example.evil.test`.

## 2. The Concept

An open redirect happens when a destination from untrusted input is followed without validation. The harm is usually phishing or chaining into another vulnerability, not direct data theft.

Safe patterns:

- **Best:** do not accept a URL. Accept a short key or id and map it server-side to a fixed destination. Watch for enumeration if the ids are guessable.
- **If a URL is unavoidable:** parse it with a maintained parser and compare scheme, canonical host and effective port against an explicit allowlist. Constrain the path when only certain endpoints are allowed.
- Reject **userinfo** (`user:pass@host`) — the visible prefix lies about the real host.
- Allow only `http` and `https`; reject `javascript:` and protocol-relative forms that change meaning.
- For local return URLs, use a helper that rejects non-local destinations rather than matching string prefixes.
- Never validate with raw prefix or suffix matching; userinfo and misleading hostnames defeat both.

Redirect validation is not authorization. The user still needs permission for the destination.

## 3. Vulnerable Code

[`examples/vulnerable/src/insecureRedirect.ts`](../examples/vulnerable/src/insecureRedirect.ts):

```ts
const TRUSTED = 'https://good.example';
return target.startsWith(TRUSTED);
```

Why it fails: `https://good.example@evil.test/` has userinfo, so the real host is `evil.test`. The prefix is still there.

## 4. Secure Solution

[`examples/secure/src/redirects.ts`](../examples/secure/src/redirects.ts):

```ts
if (candidate.username !== '' || candidate.password !== '') return false;
if (candidate.protocol !== 'http:' && candidate.protocol !== 'https:') return false;
return targets.some((target) => {
  const allowed = new URL(target.url);
  return candidate.protocol === allowed.protocol
    && candidate.host === allowed.host
    && candidate.pathname === allowed.pathname;
});
```

- `byKey` is the preferred path: the caller never supplies a URL at all.
- `isAllowed` parses with `URL` and compares components, not text.
- `redirectTo` returns the same validated string, not a transformed one that could mean something different downstream.

## 5. Verification

[`examples/secure/tests/redirects.test.ts`](../examples/secure/tests/redirects.test.ts) proves key mapping, exact component matching, rejection of userinfo and lookalike hosts, and rejection of non-HTTP schemes. The vulnerable tests show both bypasses succeeding.

**Key takeaways:** map keys to targets; parse before comparing; reject userinfo; compare scheme, host and port explicitly; never use prefix checks. Stage 12 covers URL parsing for server-side requests; this note is about redirects the browser follows.

Diagram: [07 — Redirects](../diagrams/07-redirects.md). Sources: [OWASP Unvalidated Redirects and Forwards Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html), [CWE-601](https://cwe.mitre.org/data/definitions/601.html).
