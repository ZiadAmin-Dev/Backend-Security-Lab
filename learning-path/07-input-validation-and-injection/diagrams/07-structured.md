# Keeping interpreters fixed

Covers `structured.ts`.

```mermaid
flowchart LR
    In[Untrusted value] --> LDAP[LDAP: allowlist plus RFC 4515 escaping]
    In --> XPath[XPath: fixed expression plus bound variable]
    In --> XML[XML: reject DOCTYPE and external entities]
    In --> Header[Header: reject CR, LF, NUL]
```

Read it as: each interpreter gets its own defense. There is no single "sanitize" step that covers all four.
