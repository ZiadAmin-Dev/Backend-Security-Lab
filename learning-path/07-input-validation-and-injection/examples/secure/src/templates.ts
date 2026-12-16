/**
 * Templates and output: a value is a value, never template code.
 *
 * Server-side template injection happens when input becomes template *source*
 * — even inside a string like `"Hello {{" + name + "}}"`. We do the opposite:
 * the source lives in this file, and input arrives only as named data.
 *
 * Then we encode for the exact output context. HTML text, an attribute and a
 * URL each have different rules. One "sanitize once at input" step cannot
 * cover all three, because the context is only known at the output.
 */

const HTML_TEXT: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtmlText(value: string): string {
  // Replace the five characters that can end an HTML text context. The map
  // lookup has a fallback so an unmapped character is never dropped.
  return value.replace(/[&<>"']/g, (character) => HTML_TEXT[character] ?? character);
}

export function escapeHtmlAttribute(value: string): string {
  // Attributes can also be broken out of with control characters, so those
  // go too. Same value, different context, different encoding.
  return escapeHtmlText(value).replace(/[\r\n\t]/g, (character) => `&#${character.charCodeAt(0)};`);
}

export function urlSegment(value: string): string {
  // A path segment is not HTML. Percent-encoding is the right tool here.
  return encodeURIComponent(value);
}

const TEMPLATES = {
  greeting: (name: string) => `<p>Hello ${escapeHtmlText(name)}</p>`,
  link: (id: string, label: string) =>
    `<a href="/orders/${urlSegment(id)}" title="${escapeHtmlAttribute(label)}">${escapeHtmlText(label)}</a>`,
} as const;

export function render(kind: unknown, data: Readonly<Record<string, unknown>>): string {
  // Map the choice to a fixed function. The caller never supplies template
  // source and never picks a template name from the filesystem.
  if (kind === 'greeting') {
    const name = data['name'];
    if (typeof name !== 'string') throw new Error('Invalid name');
    return TEMPLATES.greeting(name);
  }
  if (kind === 'link') {
    const id = data['id'];
    const label = data['label'];
    if (typeof id !== 'string' || typeof label !== 'string') throw new Error('Invalid link');
    return TEMPLATES.link(id, label);
  }
  throw new Error('Unknown template');
}
