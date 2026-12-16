/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * A prefix check that looks careful and is not. A link still begins with the
 * trusted domain, so the user sees a familiar URL. The last hop goes elsewhere.
 */

const TRUSTED = 'https://good.example';

export function looksTrusted(target: string): boolean {
  // `https://good.example@evil.test` has userinfo: the real host is evil.test.
  // `https://good.example.evil.test` also starts with the trusted string.
  return target.startsWith(TRUSTED);
}

export function redirect(target: string): string {
  if (!looksTrusted(target)) throw new Error('blocked');
  return target; // the browser follows the attacker's destination
}
