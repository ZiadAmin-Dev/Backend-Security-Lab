/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * The caller's URL string is treated as the destination. Whatever scheme,
 * userinfo or odd IP spelling it carries flows straight to the fetch.
 * All values are synthetic strings; no request is made.
 */

export function fetchTarget(rawUrl: string): string {
  // `file:///etc/passwd`, `http://user@127.0.0.1/`, `http://2130706433/` —
  // all accepted, because this only looks at the string the caller sent.
  return `fetch ${rawUrl}`;
}

export function hostFromString(rawUrl: string): string | undefined {
  // A hand-rolled split sees `evil.com` in `http://good.com@evil.com/`.
  return rawUrl.split('://')[1]?.split('/')[0]?.split('@')[0];
}
