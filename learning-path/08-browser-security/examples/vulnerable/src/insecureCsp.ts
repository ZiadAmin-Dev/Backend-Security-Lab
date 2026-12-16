/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * A CSP that allows inline scripts and eval, and a framing defense delivered
 * as a meta tag. Both look like controls. Neither does what the developer hopes.
 */

export function weakCsp(): string {
  // `unsafe-inline` means an injected `<script>` runs. `*` for script sources
  // means any host may host the code. This is a policy-shaped placebo.
  return "default-src *; script-src * 'unsafe-inline' 'unsafe-eval'";
}

export function framingViaMetaTag(): string {
  // Meta tags cannot deliver X-Frame-Options or frame-ancestors. The browser
  // ignores them for framing; the page remains frameable.
  return '<meta http-equiv="X-Frame-Options" content="DENY">';
}
