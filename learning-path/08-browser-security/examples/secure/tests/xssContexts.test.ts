import { describe, expect, it } from 'vitest';
import {
  encodeFor,
  encodeHtmlText,
  isDangerousContext,
  populateSink,
  sanitizeHtml,
} from '../src/xssContexts.js';

const payload = '<img src=x onerror=alert(1)>';

/**
 * The same payload goes to five parsers. Each test asks whether it came back
 * as text or survived as syntax. That is the whole XSS question.
 */
describe('context-aware output encoding', () => {
  it('turns markup into visible text in HTML body and attributes', () => {
    expect(encodeHtmlText(payload)).not.toContain('<img');
    expect(encodeFor('htmlAttribute', `" onmouseover="alert(1)`)).not.toContain('" onmouseover');
  });

  it('uses the right rules for URLs, JavaScript strings and CSS values', () => {
    expect(encodeFor('url', 'a b&c')).toBe('a%20b%26c');
    // The quote is escaped, so it cannot close the surrounding JS string.
    expect(encodeFor('jsString', 'x"; alert(1);//')).toBe('x\\"; alert(1);//');
    expect(encodeFor('cssValue', '12px')).toBe('12px');
    expect(() => encodeFor('cssValue', 'red; background:url(javascript:alert(1))')).toThrow('Unsafe CSS');
  });

  it('names contexts where encoding is not enough', () => {
    expect(isDangerousContext('scriptBody')).toBe(true);
    expect(isDangerousContext('eventHandler')).toBe(true);
    expect(isDangerousContext('htmlText')).toBe(false);
  });

  it('prefers text sinks over markup sinks', () => {
    // textContent creates a text node: the raw string stays data.
    expect(populateSink('textContent', payload, () => 'sanitized')).toBe(payload);
    // innerHTML parses markup, so the value must be sanitized first.
    expect(populateSink('innerHTML', payload, () => 'sanitized')).toBe('sanitized');
  });

  it('strips dangerous tags and attributes in the sanitizer model', () => {
    expect(sanitizeHtml('<b>hi</b><img onerror=alert(1)>', ['b'])).toBe('<b>hi</b>');
    // The opening tag carried a handler, so it is removed. Only text remains.
    const cleaned = sanitizeHtml('<b onclick=alert(1)>hi</b>', ['b']);
    expect(cleaned).not.toContain('onclick');
    expect(cleaned).not.toContain('<b ');
  });
});
