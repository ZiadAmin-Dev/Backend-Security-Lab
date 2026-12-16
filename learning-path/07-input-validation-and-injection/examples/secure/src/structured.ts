/**
 * Other interpreters: LDAP, XPath, XML and response headers.
 *
 * Same story every time — data and instructions share a channel unless you
 * separate them. LDAP filters need RFC 4515 escaping. XPath needs fixed
 * expressions with bound variables. XML parsers must refuse external entities.
 * Header values must not contain CR or LF, or you have written two headers
 * where the caller expected one.
 *
 * The XML and XPath pieces here model the decisions. No real parser or
 * directory is contacted in the lab.
 */

export function escapeLdapFilterValue(value: string): string {
  // RFC 4515: \ * ( ) and NUL become \XX hex in a search filter. A different
  // context (a distinguished name) needs different rules — do not reuse this.
  return value.replace(/[\\*()\u0000]/g, (character) =>
    `\\${character.charCodeAt(0).toString(16).padStart(2, '0').toUpperCase()}`,
  );
}

export function buildLdapFilter(input: unknown): string {
  // Allowlist first, escaping as defence in depth. A name with `*` in it
  // should not be accepted just because we know how to escape the `*`.
  if (typeof input !== 'string' || !/^[A-Za-z0-9._-]{1,64}$/.test(input)) {
    throw new Error('Invalid username');
  }
  return `(&(uid=${escapeLdapFilterValue(input)})(objectClass=person))`;
}

const XPATH_EXPRESSIONS = {
  book: '/catalog/book[@id=$id]',
  magazine: '/catalog/magazine[@id=$id]',
} as const;

export function buildXPathQuery(kind: unknown, id: unknown): {
  readonly expression: string;
  readonly variables: Readonly<Record<string, string>>;
} {
  if (kind !== 'book' && kind !== 'magazine') throw new Error('Unknown query');
  if (typeof id !== 'string' || !/^[A-Za-z0-9_-]{1,40}$/.test(id)) throw new Error('Invalid id');
  // The expression was written by us. The value travels separately as a bound
  // variable; no amount of ' or ] in input can change the expression's shape.
  return { expression: XPATH_EXPRESSIONS[kind], variables: { id } };
}

export interface XmlParserConfig {
  readonly rejectDoctype: boolean;
  readonly resolveExternalEntities: boolean;
  readonly xInclude: boolean;
}

export const SECURE_XML_CONFIG: XmlParserConfig = {
  rejectDoctype: true,
  resolveExternalEntities: false,
  xInclude: false,
};

export function parseTitle(xml: string, config: XmlParserConfig = SECURE_XML_CONFIG): string {
  // An unsafe setting is a configuration failure. Stop; do not process the
  // document with partial hardening and hope for the best.
  if (config.resolveExternalEntities || config.xInclude) throw new Error('Unsafe XML configuration');
  if (config.rejectDoctype && /<!DOCTYPE/i.test(xml)) throw new Error('DOCTYPE is not allowed');

  // A deliberately tiny mock extraction. A real parser needs the same policy
  // configured in the parser itself — the policy here is the lesson, not a
  // replacement for a maintained XML library.
  const match = /<title>([^<]{0,200})<\/title>/.exec(xml);
  return match?.[1] ?? '';
}

const HEADER_NAMES = new Set(['x-request-id', 'x-trace-id']);

export function setHeader(target: Record<string, string>, name: string, value: string): void {
  // Even the name is fixed. A caller should not be choosing arbitrary headers.
  if (!HEADER_NAMES.has(name)) throw new Error('Unknown header');
  // Reject CR, LF and NUL outright. Stripping them can hide a double-decoding
  // bug — the check must happen after the last decode, once, then stay encoded.
  if (/[\r\n\u0000]/.test(value) || value.length > 200) throw new Error('Unsafe header value');
  target[name] = value;
}
