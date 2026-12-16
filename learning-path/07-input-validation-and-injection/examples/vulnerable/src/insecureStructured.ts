/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * LDAP filter, XPath expression and XML parser settings. Each one lets the
 * caller's text become part of a query or a resource request. The parser here
 * is a mock; the configuration decisions are the real lesson.
 */

export function ldapFilter(username: string): string {
  // `*` closes the uid clause and `(uid=*)` opens another. The directory
  // cannot know which parentheses were ours.
  return `(&(uid=${username})(objectClass=person))`;
}

export function xpathFor(id: string): string {
  // `' or '1'='1` changes the predicate into "every book". Compiling the
  // string afterwards does not separate data from expression syntax.
  return `/catalog/book[@id='${id}']`;
}

export const UNSAFE_XML_CONFIG = {
  rejectDoctype: false,
  resolveExternalEntities: true,
  xInclude: true,
} as const;

export function parseXmlTitle(xml: string, config: typeof UNSAFE_XML_CONFIG): string {
  // With these settings a DOCTYPE can point at a local file or an internal
  // URL. The parser resolves it for us. No real file is read in this lab.
  if (config.resolveExternalEntities && /<!DOCTYPE/i.test(xml)) {
    return 'external entity would be resolved here';
  }
  return xml;
}
