/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * A long-lived token in localStorage and a cookie with the wrong scope. One
 * hands credentials to any XSS payload; the other lets a sibling subdomain
 * share the cookie and sends it without HTTPS. Fake values only.
 */

const store = new Map<string, string>();

export function storeAccessToken(token: string): void {
  // Page script can read this forever. One XSS payload exfiltrates it, and
  // the attacker keeps access after the user closes the tab.
  store.set('lab_access_token', token);
}

export function readAccessToken(): string | undefined {
  return store.get('lab_access_token');
}

export function sessionCookie(value: string): string {
  // Domain=.example.com shares this with every subdomain. SameSite=None with
  // no Secure is rejected or ignored by browsers. HttpOnly is missing too.
  return `session=${value}; Domain=.example.test; SameSite=None; Path=/`;
}
