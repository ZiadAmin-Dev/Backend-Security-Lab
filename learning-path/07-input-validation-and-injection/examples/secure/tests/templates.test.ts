import { describe, expect, it } from 'vitest';
import { render } from '../src/templates.js';

/**
 * Two promises here: input never becomes template source, and the same value
 * is encoded differently depending on where it lands in the page.
 */
describe('templates and output encoding', () => {
  it('renders a hostile name as text, not markup', () => {
    const html = render('greeting', { name: '<img onerror=alert(1)>' });
    expect(html).toContain('&lt;img');
    // The browser will show the characters; it will not build an element.
    expect(html).not.toContain('<img');
  });

  it('encodes differently for a URL and an attribute', () => {
    const html = render('link', { id: 'a"b', label: 'x<y' });
    expect(html).toContain('a%22b'); // percent-encoded path segment
    expect(html).toContain('x&lt;y'); // HTML-encoded text
    expect(html).not.toContain('<y');
  });

  it('never evaluates input as a template', () => {
    // `{{7*7}}` stays a literal string. No engine parses it as an expression.
    expect(render('greeting', { name: '{{7*7}}' })).toContain('{{7*7}}');
    expect(() => render('{{7*7}}', { name: 'x' })).toThrow('Unknown template');
  });

  it('refuses data of the wrong shape', () => {
    expect(() => render('greeting', { name: 42 })).toThrow('Invalid name');
    expect(() => render('link', { id: 'o1' })).toThrow('Invalid link');
  });
});
