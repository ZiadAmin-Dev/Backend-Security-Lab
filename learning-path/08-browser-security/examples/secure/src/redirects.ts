/**
 * Open redirects: the trust looks real because the first URL was yours.
 *
 * A login link points at `https://good.example?next=...` and the user trusts
 * the domain. If `next` is followed blindly, the last hop can be a phishing
 * site. String checks like `startsWith('https://good.example')` lose to
 * `https://good.example@evil.test` (userinfo) and `https://good.example.evil.test`.
 *
 * Best answer: do not take a URL at all. Take a short key and map it to a
 * fixed target. If a real URL is unavoidable, parse it and compare scheme,
 * host and port against an explicit allowlist.
 */

export interface RedirectTarget {
  readonly key: string;
  readonly url: string;
}

export function createRedirectAllowlist(targets: readonly RedirectTarget[]) {
  function byKey(key: string): string | null {
    // The caller chooses from a small set of ids. No URL text reaches the
    // response. This is the preferred pattern.
    return targets.find((target) => target.key === key)?.url ?? null;
  }

  function isAllowed(raw: string): boolean {
    let candidate: URL;
    try {
      candidate = new URL(raw);
    } catch {
      return false; // not a URL at all
    }
    // Userinfo makes the visible host a lie: `good.example@evil.test` really
    // goes to evil.test. Refuse it outright.
    if (candidate.username !== '' || candidate.password !== '') return false;
    if (candidate.protocol !== 'http:' && candidate.protocol !== 'https:') return false;

    return targets.some((target) => {
      const allowed = new URL(target.url);
      return (
        candidate.protocol === allowed.protocol &&
        candidate.host === allowed.host &&
        candidate.pathname === allowed.pathname
      );
    });
  }

  function redirectTo(raw: string): string {
    if (!isAllowed(raw)) throw new Error('Destination is not allowed');
    // We validated the parsed form; return the same string, not a transformed
    // version that could mean something else downstream.
    return raw;
  }

  return { byKey, isAllowed, redirectTo };
}
