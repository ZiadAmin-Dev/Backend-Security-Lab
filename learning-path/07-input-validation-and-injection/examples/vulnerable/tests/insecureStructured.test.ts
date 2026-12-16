import { describe, expect, it } from 'vitest';
import { ldapFilter, parseXmlTitle, UNSAFE_XML_CONFIG, xpathFor } from '../src/insecureStructured.js';

/** Three interpreters, three ways the caller's text changes the query. */
describe('vulnerable structured queries (demonstration only)', () => {
  it('an LDAP wildcard adds a second filter clause', () => {
    // The `)(uid=*)` closes our clause and opens one that matches everyone.
    expect(ldapFilter('alice)(uid=*')).toBe('(&(uid=alice)(uid=*)(objectClass=person))');
  });

  it('a quote turns an XPath lookup into "all books"', () => {
    expect(xpathFor("x' or '1'='1")).toBe("/catalog/book[@id='x' or '1'='1']");
  });

  it('an enabled external entity would be resolved', () => {
    // No real file is read — the mock just shows the parser policy in action.
    const xml = '<!DOCTYPE doc [<!ENTITY x SYSTEM "file://x">]><doc>&x;</doc>';
    expect(parseXmlTitle(xml, UNSAFE_XML_CONFIG)).toBe('external entity would be resolved here');
  });
});
