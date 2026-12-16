/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * A state-changing endpoint that trusts a cookie-carrying browser request,
 * a Referer that merely "looks right", and a GET that changes state. No real
 * service is touched — the functions just report what they would have done.
 */

export function changeState(token: string | undefined): string {
  // No token check at all. A cross-site form submission has the victim's
  // cookies, so the server cannot tell it apart from a real click.
  return `state changed (token was ${token ?? 'missing'})`;
}

export function trustReferer(referer: string | undefined): boolean {
  // A suffix check accepts `https://good.example.evil.test`. And some
  // browsers omit Referer entirely, so this "defense" fails both ways.
  return referer?.includes('good.example') ?? false;
}

export function changeViaGet(): string {
  // GET is meant to be safe. A link, image or prefetch can trigger it without
  // the user ever intending an action.
  return 'state changed by GET';
}
