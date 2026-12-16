/**
 * Clickjacking: the user clicks what they can see, not what they intended.
 *
 * An attacker frames your page, makes it transparent, and puts a tempting
 * button exactly over your "delete account" control. The browser still sends
 * the user's cookies, so the request looks legitimate. The fix is to stop the
 * page being framed, and to require real confirmation for dangerous actions.
 *
 * CSP `frame-ancestors` is the modern control; `X-Frame-Options` is the
 * widely supported backup. JavaScript frame-busters are not reliable —
 * double framing and sandboxed iframes defeat them.
 */

export interface FramingConfig {
  readonly frameAncestors: 'none' | 'self';
  readonly xFrameOptions: 'DENY' | 'SAMEORIGIN';
  readonly sameSite: 'Strict' | 'Lax' | 'None';
}

export function mayFrame(
  config: FramingConfig,
  context: { readonly topIsSameOrigin: boolean },
): boolean {
  // Either header alone can refuse. Both are set so an old browser still has
  // protection. SameSite is not part of this decision — it only controls
  // cookies, and it does not prevent framing at all.
  if (config.frameAncestors === 'none' || config.xFrameOptions === 'DENY') return false;
  return context.topIsSameOrigin;
}

export function sufficientDefense(
  kind: 'frame-buster' | 'x-frame-options' | 'frame-ancestors' | 'samesite',
): boolean {
  // Do not trust a script to break out of a frame: sandboxed iframes can stop
  // it running, and double framing can break its navigation. SameSite does
  // not block frames, only cookies on some cross-site requests.
  return kind === 'x-frame-options' || kind === 'frame-ancestors';
}

export function requiresTransactionAuthorization(
  action: 'read' | 'delete' | 'transfer',
): boolean {
  // Framing defense does not stop DoubleClickjacking in a top-level window.
  // A sensitive action needs server-side review of the actual details.
  return action !== 'read';
}

export function sameSiteWithholdsOnCrossSiteIframe(sameSite: FramingConfig['sameSite']): boolean {
  // Helpful against attacks that depend on authenticated cookies, but not a
  // framing control. A same-site sibling subdomain is still a different origin.
  return sameSite === 'Strict' || sameSite === 'Lax';
}
