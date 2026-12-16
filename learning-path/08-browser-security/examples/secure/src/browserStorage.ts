/**
 * Browser storage: where you put a token decides who can steal it.
 *
 * JavaScript can read localStorage and sessionStorage. So can any XSS payload
 * on the page. An HttpOnly cookie hides a value from script, but the browser
 * sends it automatically — which is why CSRF defenses exist. Neither storage
 * choice is "secure" on its own; each moves the risk to a different place.
 *
 * Rule of thumb here: short-lived access tokens in memory, refresh tokens in
 * an HttpOnly cookie, preferences in localStorage. Long-lived secrets never
 * go where script can read them.
 */

export type StorageKind = 'localStorage' | 'sessionStorage' | 'memory' | 'httpOnlyCookie';

export interface StorageDecision {
  readonly kind: StorageKind;
  readonly reason: string;
}

export function storageFor(
  item: 'accessToken' | 'refreshToken' | 'theme',
): StorageDecision {
  switch (item) {
    case 'accessToken':
      // Memory dies with the page: a stolen token has a short life. It also
      // means a reload must mint or refresh one — that cost is the point.
      return { kind: 'memory', reason: 'short-lived and unreadable by other scripts' };
    case 'refreshToken':
      // HttpOnly keeps it away from XSS; SameSite and CSRF tokens address the
      // automatic-sending problem (Stage 05 and csrf.ts).
      return { kind: 'httpOnlyCookie', reason: 'hidden from script, paired with CSRF defense' };
    case 'theme':
      // Non-secret preferences are fine. XSS can change a theme; that is not
      // a credential leak.
      return { kind: 'localStorage', reason: 'non-secret preference' };
  }
}

export function scriptCanRead(kind: StorageKind): boolean {
  // An XSS payload runs as page script. Anything script can read, it can steal.
  return kind === 'localStorage' || kind === 'sessionStorage';
}

export function cookieIsHardened(cookie: string): boolean {
  // Host-only (no Domain) keeps a compromised sibling subdomain out. Secure
  // and SameSite stop plaintext and cross-site sending. HttpOnly stops script.
  return (
    /HttpOnly/.test(cookie) &&
    /Secure/.test(cookie) &&
    /SameSite=(Strict|Lax)/.test(cookie) &&
    !/Domain=/i.test(cookie)
  );
}
