/**
 * XSS: the browser decides what your string means.
 *
 * The same characters are a name in HTML text, an attribute value, a URL, a
 * JavaScript string or a CSS value — and each parser has different rules. One
 * "sanitize at input" step cannot cover all of them, because the context only
 * exists at the output. So we encode at output, for the exact destination.
 *
 * Prefer safe sinks: `textContent` makes a text node, while `innerHTML` parses
 * markup. If users must author HTML, use a maintained sanitizer such as
 * DOMPurify. The tiny sanitizer below models the decision, not a replacement.
 */

export type XssContext = 'htmlText' | 'htmlAttribute' | 'url' | 'jsString' | 'cssValue';

const HTML: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function encodeHtmlText(value: string): string {
  // The five characters that can end an HTML text context. An attacker's
  // `<script>` becomes visible text instead of an element.
  return value.replace(/[&<>"']/g, (character) => HTML[character] ?? character);
}

export function encodeHtmlAttribute(value: string): string {
  // Quotes matter even more here. Control characters can also confuse the
  // attribute parser, so they go too. Keep the attribute name fixed in code.
  return encodeHtmlText(value).replace(/[\r\n\t]/g, (character) => `&#${character.charCodeAt(0)};`);
}

export function encodeUrlComponent(value: string): string {
  // Percent-encode a *component*, not the whole URL. This does not decide
  // whether the destination is allowed — that is a separate check.
  return encodeURIComponent(value);
}

export function encodeJsString(value: string): string {
  // A model only: escape delimiters and control characters so a value cannot
  // close the quoted string. Real inline script needs a maintained encoder
  // that understands both JavaScript and the enclosing HTML script context.
  return value.replace(/[\\"'\u0000-\u001f]/g, (character) => {
    if (character === '\\') return '\\\\';
    if (character === '"') return '\\"';
    if (character === "'") return "\\'";
    return `\\u${character.charCodeAt(0).toString(16).padStart(4, '0')}`;
  });
}

const SAFE_CSS_VALUE = /^[A-Za-z0-9 _-]{1,60}$/;

export function encodeCssValue(value: string): string {
  // Don't interpolate into CSS syntax at all. An allowlist of simple values
  // is safer than trying to escape every CSS rule. Use CSSOM with a fixed
  // property name in real code.
  if (!SAFE_CSS_VALUE.test(value)) throw new Error('Unsafe CSS value');
  return value;
}

export function encodeFor(context: XssContext, value: string): string {
  switch (context) {
    case 'htmlText': return encodeHtmlText(value);
    case 'htmlAttribute': return encodeHtmlAttribute(value);
    case 'url': return encodeUrlComponent(value);
    case 'jsString': return encodeJsString(value);
    case 'cssValue': return encodeCssValue(value);
  }
}

export const DANGEROUS_CONTEXTS = ['scriptBody', 'htmlComment', 'styleBody', 'tagName', 'eventHandler'] as const;
export type DangerousContext = (typeof DANGEROUS_CONTEXTS)[number];

export function isDangerousContext(context: string): boolean {
  // In these places encoding does not reliably save you. Refuse the design
  // instead of trying harder with escapes.
  return (DANGEROUS_CONTEXTS as readonly string[]).includes(context);
}

export function populateSink(
  kind: 'textContent' | 'innerHTML',
  value: string,
  sanitize: (dirty: string) => string,
): string {
  // `textContent` makes a text node: the value stays data. `innerHTML` parses
  // markup, so the value must be sanitized first — and the sanitizer output
  // must not be modified afterwards.
  return kind === 'textContent' ? value : sanitize(value);
}

export function sanitizeHtml(dirty: string, allowedTags: readonly string[]): string {
  // Teaching model: keep a few tags with no attributes; escape everything else.
  // Production use must call a maintained, regularly patched sanitizer.
  const parts = dirty.split(/(<\/?[A-Za-z][A-Za-z0-9]*\s*[^>]*>)/g);
  return parts.map((part) => {
    const match = /^<\/?([A-Za-z][A-Za-z0-9]*)\s*([^>]*)>$/.exec(part);
    if (match === null) return part.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const tag = (match[1] ?? '').toLowerCase();
    const attributes = match[2] ?? '';
    // `<b onclick=...>` loses the tag entirely rather than keeping a dangerous attribute.
    if (!allowedTags.includes(tag) || attributes.trim() !== '') return '';
    return part;
  }).join('');
}
