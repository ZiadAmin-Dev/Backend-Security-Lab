/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * Here are the classic OAuth mistakes packed into one tiny module: wildcard
 * redirect matching, optional state, reusable codes, and an API key pasted
 * into a URL. Each one has been seen in real systems. None of it is safe.
 */

const codes = new Map<string, string>();

export function authorize(redirectUri: string, state?: string): { code: string; redirect: string } {
  // A pattern like "anything under example.com" is not the same as an exact
  // registered URI. A subdomain takeover can turn it into an attacker URL.
  if (!redirectUri.includes('example.test')) {
    throw new Error('Bad redirect');
  }
  // `state` binds the callback to the browser that started the flow. Making
  // it optional lets an attacker inject a code into a victim's session.
  const code = 'fixed-code-1234';
  codes.set(code, redirectUri);
  return { code, redirect: redirectUri, ...(state === undefined ? {} : { state }) };
}

export function exchange(code: string): { accessToken: string } {
  // No PKCE, no client binding, and the code is never burned. Replay it as
  // many times as you like.
  if (!codes.has(code)) throw new Error('Unknown code');
  return { accessToken: 'fixed-access-token' };
}

export function buildApiUrl(apiKey: string): string {
  // Keys in query strings end up in browser history, proxy logs and Referer
  // headers. That is not a hypothetical leak; it is the default outcome.
  return `https://api.example.test/data?key=${apiKey}`;
}
