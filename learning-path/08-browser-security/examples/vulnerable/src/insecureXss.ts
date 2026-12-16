/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * Three classic XSS mistakes: value pasted into markup, an unsafe sink, and a
 * filter that knows exactly one bad tag. No real browser runs here — we only
 * show the strings a browser would receive.
 */

export function renderRaw(value: string): string {
  // `<img onerror=alert(1)>` arrives as markup, not as text the user typed.
  return `<span>${value}</span>`;
}

export function injectHtml(containerId: string, value: string): string {
  // In a real page this is `document.getElementById(containerId).innerHTML = value`.
  // The browser parses whatever comes back, including script-carrying markup.
  return `set innerHTML of #${containerId} to ${value}`;
}

export function filterTags(dirty: string): string {
  // Blocklist: ban `<script>` and welcome `<img onerror>`, `<svg onload>`,
  // `<iframe src=javascript:...>` and every variant nobody thought of.
  return dirty.replace(/<script>/gi, '').replace(/<\/script>/gi, '');
}
