import { describe, expect, it } from 'vitest';
import {
  buildLdapFilter,
  buildXPathQuery,
  escapeLdapFilterValue,
  parseTitle,
  SECURE_XML_CONFIG,
  setHeader,
} from '../src/structured.js';

/**
 * Four interpreters, one rule: the application owns the structure, the caller
 * owns only the values. Every test tries to blur that line.
 */
describe('structured injection defenses', () => {
  it('escapes LDAP filter metacharacters', () => {
    // RFC 4515 hex escaping: ( is \28 and ) is \29.
    expect(escapeLdapFilterValue('a(b)c')).toBe('a\\28b\\29c');
    expect(buildLdapFilter('alice')).toContain('(uid=alice)');
    // The allowlist refuses the wildcard attempt before escaping matters.
    expect(() => buildLdapFilter('alice)(uid=*')).toThrow('Invalid username');
  });

  it('keeps the XPath expression fixed and binds the value separately', () => {
    const query = buildXPathQuery('book', 'b1');
    expect(query.expression).toBe('/catalog/book[@id=$id]');
    expect(query.variables).toEqual({ id: 'b1' });
    // A predicate smuggled into the "kind" cannot become part of the path.
    expect(() => buildXPathQuery("book' or '1'='1", 'b1')).toThrow('Unknown query');
  });

  it('refuses DOCTYPE and unsafe XML parser settings', () => {
    expect(parseTitle('<doc><title>Hello</title></doc>')).toBe('Hello');
    expect(() => parseTitle('<!DOCTYPE doc [<!ENTITY x SYSTEM "file://x">]><doc>&x;</doc>'))
      .toThrow('DOCTYPE is not allowed');
    // A caller cannot quietly turn external entity resolution back on.
    expect(() => parseTitle('<doc/>', { ...SECURE_XML_CONFIG, resolveExternalEntities: true }))
      .toThrow('Unsafe XML configuration');
  });

  it('rejects CRLF in response header values', () => {
    const headers: Record<string, string> = {};
    setHeader(headers, 'x-request-id', 'abc-123');
    expect(headers['x-request-id']).toBe('abc-123');
    // One value must never become two header lines.
    expect(() => setHeader(headers, 'x-request-id', 'a\r\nX-Admin: 1')).toThrow('Unsafe header value');
    expect(() => setHeader(headers, 'set-cookie', 'x')).toThrow('Unknown header');
  });
});
