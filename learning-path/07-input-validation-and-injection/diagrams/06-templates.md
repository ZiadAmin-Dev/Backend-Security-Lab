# Encoding at the output

Covers `templates.ts`.

```mermaid
flowchart LR
    Data[Untrusted value] --> Kind{Output context}
    Kind -->|HTML text| Entities[HTML entity encoding]
    Kind -->|Attribute| Attr[Entities plus controls]
    Kind -->|URL segment| Percent[Percent encoding]
    Entities --> Page[Fixed template source]
    Attr --> Page
    Percent --> Page
```

Read it as: one value, three rules. The template source is written in code; input only fills named variables.
